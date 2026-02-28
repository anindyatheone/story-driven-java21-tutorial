package com.cipher.tutorial;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * CIPHER: Operation Zero Day — Java 21 Tutorial Backend
 *
 * This backend is itself written using Java 21 features to demonstrate them in production:
 *
 *   - Records          → API request/response models (CodeSubmission, ExecutionResult, TestResult)
 *   - Sealed Classes   → ExecutionOutcome hierarchy (Success, CompilationFailure, RuntimeFailure, Timeout)
 *   - Pattern Matching → Switch expressions in ExecutionService to handle outcome types
 *   - Virtual Threads  → Spring Boot 3.2 with spring.threads.virtual.enabled=true
 *                        + explicit virtual thread executor in the sandbox
 *   - Text Blocks      → Multi-line Java source templates and error messages
 *   - var              → Used throughout for local type inference
 *
 * The sandbox compiles and runs user-submitted Java 21 code in a
 * restricted subprocess with a hard timeout.
 */
@SpringBootApplication
public class CipherTutorialApplication {

    public static void main(String[] args) {
        SpringApplication.run(CipherTutorialApplication.class, args);
    }
}
