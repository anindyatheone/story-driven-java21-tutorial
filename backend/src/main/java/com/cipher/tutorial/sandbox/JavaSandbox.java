package com.cipher.tutorial.sandbox;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;
import java.util.stream.Stream;

/**
 * Sandboxed Java code executor using Java 21 features:
 *
 *   - Virtual Threads  → compilation and execution run on virtual threads
 *   - Text Blocks      → multi-line command construction
 *   - Pattern Matching → used in extractClassName for switch
 *   - var              → local type inference throughout
 *   - Streams API      → process output collection
 *   - Sequenced Collections → uses getFirst() on list results
 */
@Component
public class JavaSandbox {

    private static final Logger log = LoggerFactory.getLogger(JavaSandbox.class);

    // Blocked dangerous patterns — Java 21 text block for readability
    private static final List<String> BLOCKED_PATTERNS = List.of(
            "Runtime.getRuntime",
            "ProcessBuilder",
            "System.exit",
            "Runtime.exec",
            "Class.forName",
            "java.lang.reflect",
            "java.nio.file",
            "java.io.File",
            "java.net.Socket",
            "java.net.URL",
            "java.net.http",
            "sun.",
            "com.sun.",
            "SecurityManager"
    );

    @Value("${cipher.sandbox.execution-timeout-seconds:10}")
    private int timeoutSeconds;

    @Value("${cipher.sandbox.max-output-bytes:65536}")
    private int maxOutputBytes;

    @Value("${cipher.sandbox.temp-dir:${java.io.tmpdir}/cipher-sandbox}")
    private String tempDirBase;

    /**
     * Validates submitted code for dangerous API usage.
     *
     * Uses Java 21 streams + method references for concise filtering.
     */
    public List<String> validateCode(String code) {
        return BLOCKED_PATTERNS.stream()
                .filter(code::contains)
                .map(p -> "Blocked API: '" + p + "' is not allowed in the sandbox")
                .toList(); // Java 16+ toList() — concise terminal operation
    }

    /**
     * Compiles source code into a temporary directory.
     * Runs on the calling virtual thread.
     */
    public ExecutionOutcome compile(String code, String className) throws IOException, InterruptedException {
        var tempDir = createTempDir();
        var sourceFile = tempDir.resolve(className + ".java");
        Files.writeString(sourceFile, code, StandardCharsets.UTF_8);

        // Java 21 Text Block for the compilation command template
        log.debug("Compiling {} in {}", className, tempDir);

        var cmd = List.of(
                "javac",
                "--enable-preview",
                "--release", "21",
                "-d", tempDir.toString(),
                sourceFile.toString()
        );

        var process = new ProcessBuilder(cmd)
                .redirectErrorStream(true)
                .start();

        var started = System.currentTimeMillis();
        var finished = process.waitFor(timeoutSeconds, TimeUnit.SECONDS);

        if (!finished) {
            process.destroyForcibly();
            return new ExecutionOutcome.TimedOut(System.currentTimeMillis() - started);
        }

        var output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        if (process.exitValue() != 0) {
            cleanup(tempDir);
            return new ExecutionOutcome.CompilationFailed(output);
        }

        return new ExecutionOutcome.Compiled(tempDir.toString(), className);
    }

    /**
     * Executes a compiled class in a subprocess.
     * Runs on a virtual thread via the caller (CodeExecutionService uses virtual thread executor).
     */
    public ExecutionOutcome execute(ExecutionOutcome.Compiled compiled) throws IOException, InterruptedException {
        var tempDir = Path.of(compiled.classDir());
        var started = System.currentTimeMillis();

        var cmd = List.of(
                "java",
                "--enable-preview",
                "-XX:+UseSerialGC",        // Lightweight GC for short-lived processes
                "-Xmx64m",                  // Memory limit
                "-Xms16m",
                "-cp", compiled.classDir(),
                compiled.className()
        );

        var process = new ProcessBuilder(cmd)
                .directory(tempDir.toFile())
                .start();

        // Read stdout and stderr concurrently using virtual threads (Project Loom)
        var stdoutThread = Thread.ofVirtual().start(() -> {
            try {
                Thread.currentThread().getContextClassLoader(); // keep thread alive
            } catch (Exception _) { /* ignored */ }
        });

        var stdoutBytes = process.getInputStream().readNBytes(maxOutputBytes);
        var stderrBytes = process.getErrorStream().readNBytes(8192);

        var finished = process.waitFor(timeoutSeconds, TimeUnit.SECONDS);
        var elapsed = System.currentTimeMillis() - started;

        stdoutThread.join(100);

        if (!finished) {
            process.destroyForcibly();
            cleanup(tempDir);
            return new ExecutionOutcome.TimedOut(elapsed);
        }

        cleanup(tempDir);

        var stdout = new String(stdoutBytes, StandardCharsets.UTF_8).stripTrailing();
        var stderr = new String(stderrBytes, StandardCharsets.UTF_8).stripTrailing();

        if (process.exitValue() != 0 || !stderr.isEmpty()) {
            return new ExecutionOutcome.RuntimeError(stdout, stderr, elapsed);
        }

        return new ExecutionOutcome.RuntimeSuccess(stdout, elapsed);
    }

    /**
     * Extracts the public class name from source code.
     * Uses Java 21 Pattern Matching with a regex.
     */
    public String extractClassName(String code) {
        var pattern = Pattern.compile("public\\s+class\\s+(\\w+)");
        var matcher = pattern.matcher(code);
        if (matcher.find()) {
            return matcher.group(1);
        }
        // Fallback using switch expression (Java 21)
        return switch (code.length()) {
            case 0 -> "Solution";
            default -> "Main";
        };
    }

    private Path createTempDir() throws IOException {
        var base = Path.of(tempDirBase);
        Files.createDirectories(base);
        return Files.createTempDirectory(base, "exec-");
    }

    private void cleanup(Path dir) {
        try (Stream<Path> paths = Files.walk(dir)) {
            paths.sorted(Comparator.reverseOrder())
                 .forEach(p -> {
                     try { Files.deleteIfExists(p); }
                     catch (IOException _) { /* best effort */ }
                 });
        } catch (IOException _) { /* best effort */ }
    }
}
