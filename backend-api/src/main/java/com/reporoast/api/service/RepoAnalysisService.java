package com.reporoast.api.service;

import com.reporoast.api.domain.RepoRequest;
import com.reporoast.common.domain.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Service for handling repository analysis requests
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RepoAnalysisService {

    private final KafkaTemplate<String, RepoAnalysisRequest> kafkaTemplate;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final String REQUEST_PREFIX = "analysis:request:";
    private static final String CACHE_PREFIX = "analysis:cache:";
    private static final Duration REQUEST_TTL = Duration.ofHours(1);
    private static final Duration CACHE_TTL = Duration.ofHours(24);

    /**
     * Submit a new repository analysis request
     */
    public RepoAnalysisResponse submitAnalysis(RepoRequest request) {
        String repoUrl = request.getRepoUrl().replaceAll("/$", "");
        String cacheKey = CACHE_PREFIX + generateCacheKey(repoUrl);

        // Check cache first
        Object cachedData = redisTemplate.opsForValue().get(cacheKey);
        if (cachedData != null) {
            log.info("Cache hit for repository: {}", repoUrl);
            if (cachedData instanceof RepoAnalysisResponse) {
                return (RepoAnalysisResponse) cachedData;
            }
        }

        // Generate unique request ID
        String requestId = UUID.randomUUID().toString();
        log.info("Creating new analysis request: {} for repository: {}", requestId, repoUrl);

        // Create pending response
        RepoAnalysisResponse response = RepoAnalysisResponse.builder()
                .requestId(requestId)
                .repoUrl(repoUrl)
                .status(AnalysisStatus.PENDING)
                .message("Your repo is being roasted... 🍖")
                .build();

        // Cache the pending status
        redisTemplate.opsForValue().set(REQUEST_PREFIX + requestId, response, REQUEST_TTL);

        // Send to Kafka for processing
        RepoAnalysisRequest analysisRequest = RepoAnalysisRequest.builder()
                .requestId(requestId)
                .repoUrl(repoUrl)
                .owner(request.getOwner())
                .repoName(request.getRepoName())
                .build();

        try {
            kafkaTemplate.send("repo-analysis", analysisRequest);
            log.info("Sent analysis request to Kafka: {}", requestId);
        } catch (Exception e) {
            log.error("Failed to send message to Kafka", e);
            // Update status to failed
            response.setStatus(AnalysisStatus.FAILED);
            response.setError("Failed to queue analysis request");
            redisTemplate.opsForValue().set(REQUEST_PREFIX + requestId, response, REQUEST_TTL);
        }

        return response;
    }

    /**
     * Get the status of an existing analysis request
     */
    public RepoAnalysisResponse getStatus(String requestId) {
        Object data = redisTemplate.opsForValue().get(REQUEST_PREFIX + requestId);
        if (data == null) {
            return null;
        }
        // Handle deserialization from worker's format
        if (data instanceof RepoAnalysisResponse) {
            return (RepoAnalysisResponse) data;
        }
        // Convert from LinkedHashMap (worker format) to RepoAnalysisResponse
        return convertToResponse(data);
    }

    /**
     * Convert data from worker format to RepoAnalysisResponse
     */
    @SuppressWarnings("unchecked")
    private RepoAnalysisResponse convertToResponse(Object data) {
        try {
            // Handle LinkedHashMap from worker's JSON
            if (data instanceof java.util.LinkedHashMap) {
                java.util.LinkedHashMap<String, Object> map = (java.util.LinkedHashMap<String, Object>) data;

                String statusStr = (String) map.get("status");
                AnalysisStatus status = AnalysisStatus.valueOf(statusStr);

                return RepoAnalysisResponse.builder()
                        .requestId((String) map.get("requestId"))
                        .repoUrl((String) map.get("repoUrl"))
                        .status(status)
                        .message((String) map.get("message"))
                        .roast((String) map.get("roast"))
                        .completedAt(parseLocalDateTime(map.get("completedAt")))
                        .build();
            }
        } catch (Exception e) {
            log.error("Error converting response from worker", e);
        }

        // Fallback to processing status
        return RepoAnalysisResponse.builder()
                .status(AnalysisStatus.PROCESSING)
                .message("Your repo is being roasted... 🍖")
                .build();
    }

    private LocalDateTime parseLocalDateTime(Object dateTime) {
        if (dateTime == null) return null;
        if (dateTime instanceof String) {
            return LocalDateTime.parse((String) dateTime);
        }
        return null;
    }

    /**
     * Update the result of an analysis (called by worker)
     */
    public void updateResult(RepoAnalysisResponse response) {
        String requestId = response.getRequestId();
        String repoUrl = response.getRepoUrl();
        String cacheKey = CACHE_PREFIX + generateCacheKey(repoUrl);

        // Set completion timestamp
        response.setCompletedAt(LocalDateTime.now());

        // Update both the request and cache
        redisTemplate.opsForValue().set(REQUEST_PREFIX + requestId, response, CACHE_TTL);
        redisTemplate.opsForValue().set(cacheKey, response, CACHE_TTL);

        log.info("Updated result for request: {}", requestId);
    }

    /**
     * Generate a cache key from repository URL
     */
    private String generateCacheKey(String repoUrl) {
        return String.valueOf(repoUrl.hashCode());
    }
}
