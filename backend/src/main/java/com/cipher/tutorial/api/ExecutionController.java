package com.cipher.tutorial.api;

import com.cipher.tutorial.model.CodeSubmission;
import com.cipher.tutorial.model.ExecutionResult;
import com.cipher.tutorial.sandbox.CodeExecutionService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for the sandbox execution endpoint.
 *
 * Because spring.threads.virtual.enabled=true, every request here runs
 * on a Java 21 Virtual Thread automatically — no thread pool exhaustion,
 * no reactive programming needed for high concurrency.
 */
@RestController
@RequestMapping("/api")
public class ExecutionController {

    private static final Logger log = LoggerFactory.getLogger(ExecutionController.class);

    private final CodeExecutionService executionService;

    public ExecutionController(CodeExecutionService executionService) {
        this.executionService = executionService;
    }

    @PostMapping("/execute")
    public ResponseEntity<ExecutionResult> execute(@Valid @RequestBody CodeSubmission submission) {
        log.info("Executing code for episode={} challenge={}", submission.episodeId(), submission.challengeId());
        var result = executionService.execute(submission);

        // Java 21 Pattern Matching: use result record components in log
        log.info("Execution result: success={} time={}ms tests={}",
                result.success(), result.executionTime(),
                result.testResults() != null ? result.testResults().size() : 0);

        return ResponseEntity.ok(result);
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        // Java 21 Text Block for the response
        var status = """
                {
                  "status": "CIPHER backend online",
                  "java": "%s",
                  "virtual_threads": "enabled"
                }
                """.formatted(System.getProperty("java.version"));
        return ResponseEntity.ok(status);
    }
}
