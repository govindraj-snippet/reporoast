package com.reporoast.common.domain;

/**
 * Status of a repository analysis request
 */
public enum AnalysisStatus {
    /**
     * Request has been submitted and is queued
     */
    PENDING,

    /**
     * Request is being processed by the worker
     */
    PROCESSING,

    /**
     * Analysis completed successfully
     */
    COMPLETED,

    /**
     * Analysis failed
     */
    FAILED
}
