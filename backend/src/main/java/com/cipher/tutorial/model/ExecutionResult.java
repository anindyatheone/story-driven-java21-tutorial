package com.cipher.tutorial.model;

import java.util.List;

/**
 * Java 21 Record — the full response from the sandbox execution.
 *
 * Uses a static factory pattern with named constructors for clarity.
 */
public record ExecutionResult(
        boolean success,
        String output,
        String error,
        String compilationErrors,
        long executionTime,
        List<TestResult> testResults
) {
    /** Factory: successful execution with test results */
    public static ExecutionResult success(String output, long ms, List<TestResult> tests) {
        return new ExecutionResult(true, output, null, null, ms, tests);
    }

    /** Factory: compilation failed */
    public static ExecutionResult compilationFailure(String errors, long ms) {
        return new ExecutionResult(false, "", null, errors, ms, List.of());
    }

    /** Factory: runtime error */
    public static ExecutionResult runtimeFailure(String output, String error, long ms) {
        return new ExecutionResult(false, output, error, null, ms, List.of());
    }

    /** Factory: timed out */
    public static ExecutionResult timeout(long ms) {
        return new ExecutionResult(
                false, "", "Execution timed out. Check for infinite loops.", null, ms, List.of()
        );
    }
}
