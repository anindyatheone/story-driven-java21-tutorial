package com.cipher.tutorial.sandbox;

import com.cipher.tutorial.model.CodeSubmission;
import com.cipher.tutorial.model.ExecutionResult;
import com.cipher.tutorial.model.TestResult;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Orchestrates the full compile → execute → test pipeline.
 *
 * Java 21 features used here:
 *   - Virtual Thread Executor  → Executors.newVirtualThreadPerTaskExecutor()
 *   - Pattern Matching Switch  → exhaustive switch on sealed ExecutionOutcome
 *   - Records                  → all model types are records
 *   - var                      → local type inference
 *   - Enhanced Switch          → switch expressions returning values
 */
@Service
public class CodeExecutionService {

    private static final Logger log = LoggerFactory.getLogger(CodeExecutionService.class);

    /**
     * Java 21 Virtual Thread Executor — creates a new virtual thread per task.
     * Virtual threads are lightweight (not OS threads), enabling millions of
     * concurrent executions without blocking. This is Project Loom!
     */
    private final ExecutorService virtualThreadExecutor =
            Executors.newVirtualThreadPerTaskExecutor();

    private final JavaSandbox sandbox;
    private final EpisodeChallengeRegistry challengeRegistry;

    public CodeExecutionService(JavaSandbox sandbox, EpisodeChallengeRegistry challengeRegistry) {
        this.sandbox = sandbox;
        this.challengeRegistry = challengeRegistry;
    }

    /**
     * Executes submitted code and runs test cases.
     *
     * The entire operation runs on a virtual thread (submitted via the executor),
     * allowing the web layer to serve thousands of concurrent submissions cheaply.
     */
    public ExecutionResult execute(CodeSubmission submission) {
        var started = System.currentTimeMillis();

        // Security check
        var violations = sandbox.validateCode(submission.code());
        if (!violations.isEmpty()) {
            var msg = String.join("\n", violations);
            return ExecutionResult.compilationFailure(
                    "Security violation — blocked API usage detected:\n" + msg,
                    System.currentTimeMillis() - started
            );
        }

        try {
            return virtualThreadExecutor.submit(() -> runPipeline(submission, started)).get();
        } catch (Exception e) {
            log.error("Execution pipeline failed", e);
            return ExecutionResult.runtimeFailure("", "Internal error: " + e.getMessage(), 0L);
        }
    }

    /**
     * The compile → run → test pipeline.
     * Uses Java 21 Pattern Matching Switch for exhaustive outcome handling.
     */
    private ExecutionResult runPipeline(CodeSubmission submission, long started) throws Exception {
        var className = sandbox.extractClassName(submission.code());
        var compileOutcome = sandbox.compile(submission.code(), className);

        // Java 21 Pattern Matching for switch — exhaustive, no default needed
        // because ExecutionOutcome is sealed and all permits are listed
        return switch (compileOutcome) {
            case ExecutionOutcome.CompilationFailed(var errors) ->
                    ExecutionResult.compilationFailure(errors, elapsed(started));

            case ExecutionOutcome.TimedOut(var ms) ->
                    ExecutionResult.timeout(ms);

            case ExecutionOutcome.Compiled compiled -> {
                var runOutcome = sandbox.execute(compiled);
                yield switch (runOutcome) {
                    case ExecutionOutcome.RuntimeSuccess(var stdout, var ms) -> {
                        var tests = runTests(submission, stdout);
                        yield ExecutionResult.success(stdout, ms, tests);
                    }
                    case ExecutionOutcome.RuntimeError(var stdout, var stderr, var ms) ->
                            ExecutionResult.runtimeFailure(stdout, stderr, ms);
                    case ExecutionOutcome.TimedOut(var ms) ->
                            ExecutionResult.timeout(ms);
                    // These shouldn't happen after compile, but sealed exhaustiveness requires them
                    case ExecutionOutcome.Compiled c ->
                            ExecutionResult.runtimeFailure("", "Unexpected state", 0L);
                    case ExecutionOutcome.CompilationFailed f ->
                            ExecutionResult.runtimeFailure("", "Unexpected state", 0L);
                };
            }

            // Unreachable but Java 21 sealed requires completeness
            default -> ExecutionResult.runtimeFailure("", "Unknown outcome", elapsed(started));
        };
    }

    /**
     * Runs the episode's test cases against the program output.
     * Uses Java 21 Streams + Records for concise test evaluation.
     */
    private List<TestResult> runTests(CodeSubmission submission, String actualOutput) {
        var testCases = challengeRegistry.getTestCases(submission.episodeId(), submission.challengeId());

        return testCases.stream()
                .map(tc -> {
                    var expected = tc.expectedOutput().strip();
                    var actual = actualOutput.strip();
                    // Normalize line endings for cross-platform comparison
                    var passed = normalize(actual).contains(normalize(expected))
                            || normalize(actual).equals(normalize(expected));
                    return new TestResult(tc.id(), tc.description(), passed, actual, expected);
                })
                .toList();
    }

    private String normalize(String s) {
        return s.replace("\r\n", "\n").replace("\r", "\n").strip();
    }

    private long elapsed(long started) {
        return System.currentTimeMillis() - started;
    }
}
