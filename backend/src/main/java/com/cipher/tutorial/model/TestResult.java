package com.cipher.tutorial.model;

/**
 * Java 21 Record — result of a single test case evaluation.
 *
 * Records are perfect for data-carrier objects like test results:
 * immutable, transparent, and self-documenting.
 */
public record TestResult(
        String testId,
        String description,
        boolean passed,
        String actualOutput,
        String expectedOutput
) {}
