package com.cipher.tutorial.sandbox;

/**
 * Java 21 Sealed Interface — models all possible outcomes of a sandbox execution.
 *
 * Sealed classes restrict which classes can implement/extend them. Combined with
 * Java 21 pattern matching switch, the compiler enforces exhaustive handling of
 * every possible outcome — no default case needed, no missed cases possible.
 *
 * This is the same concept taught in Episode 4 of the tutorial!
 */
public sealed interface ExecutionOutcome
        permits ExecutionOutcome.Compiled,
                ExecutionOutcome.CompilationFailed,
                ExecutionOutcome.RuntimeSuccess,
                ExecutionOutcome.RuntimeError,
                ExecutionOutcome.TimedOut {

    /**
     * Compilation succeeded, ready to run.
     * Uses a Java 21 Record as the sealed variant.
     */
    record Compiled(String classDir, String className) implements ExecutionOutcome {}

    /**
     * Compilation failed with error output.
     */
    record CompilationFailed(String errors) implements ExecutionOutcome {}

    /**
     * Execution completed successfully.
     */
    record RuntimeSuccess(String stdout, long elapsedMs) implements ExecutionOutcome {}

    /**
     * Execution completed but with a non-zero exit code or stderr output.
     */
    record RuntimeError(String stdout, String stderr, long elapsedMs) implements ExecutionOutcome {}

    /**
     * Execution was forcibly terminated after exceeding the timeout.
     */
    record TimedOut(long elapsedMs) implements ExecutionOutcome {}
}
