package com.reporoast.common.domain;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Response containing the status and result of a repository analysis
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class RepoAnalysisResponse {

    /**
     * Unique identifier for this analysis request
     */
    private String requestId;

    /**
     * The GitHub repository URL being analyzed
     */
    private String repoUrl;

    /**
     * Current status of the analysis
     */
    private AnalysisStatus status;

    /**
     * Human-readable status message
     */
    private String message;

    /**
     * The visual diagram data (available when status is COMPLETED)
     */
    private DiagramData diagram;

    /**
     * Full directory tree structure (available when status is COMPLETED)
     */
    private List<FileNode> directoryTree;

    /**
     * The AI-generated roast (available when status is COMPLETED)
     */
    private String roast;

    /**
     * List of improvement tips (available when status is COMPLETED)
     */
    private List<String> tips;

    /**
     * Timestamp when analysis completed
     */
    private LocalDateTime completedAt;

    /**
     * Error message if status is FAILED
     */
    private String error;
}
