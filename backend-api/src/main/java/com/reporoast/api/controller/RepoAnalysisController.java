package com.reporoast.api.controller;

import com.reporoast.common.domain.RepoAnalysisResponse;
import com.reporoast.api.domain.RepoRequest;
import com.reporoast.api.service.RepoAnalysisService;
import javax.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for repository analysis
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Slf4j
public class RepoAnalysisController {

    private final RepoAnalysisService analysisService;

    /**
     * Submit a repository for analysis
     *
     * @param request The repository URL
     * @return Analysis response with request ID
     */
    @PostMapping("/repo/analyze")
    public ResponseEntity<RepoAnalysisResponse> analyze(@Valid @RequestBody RepoRequest request) {
        log.info("Received analysis request for: {}", request.getRepoUrl());

        try {
            RepoAnalysisResponse response = analysisService.submitAnalysis(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            log.error("Invalid request: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            log.error("Error processing request", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Get the status of an existing analysis request
     *
     * @param requestId The unique request identifier
     * @return Current analysis status and result (if completed)
     */
    @GetMapping("/repo/status/{requestId}")
    public ResponseEntity<RepoAnalysisResponse> getStatus(@PathVariable String requestId) {
        log.debug("Checking status for request: {}", requestId);

        RepoAnalysisResponse response = analysisService.getStatus(requestId);

        if (response == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(response);
    }

    /**
     * Health check endpoint
     */
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("RepoRoast API is running! 🔥");
    }
}
