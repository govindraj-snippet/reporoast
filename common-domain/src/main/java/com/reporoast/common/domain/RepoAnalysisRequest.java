package com.reporoast.common.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Message sent to Kafka for processing by the worker
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RepoAnalysisRequest {

    /**
     * Unique identifier for this analysis request
     */
    private String requestId;

    /**
     * The GitHub repository URL to analyze
     */
    private String repoUrl;

    /**
     * Repository owner (extracted from URL)
     */
    private String owner;

    /**
     * Repository name (extracted from URL)
     */
    private String repoName;
}
