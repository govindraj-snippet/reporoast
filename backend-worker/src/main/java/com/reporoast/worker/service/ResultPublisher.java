package com.reporoast.worker.service;

import com.reporoast.common.domain.AnalysisStatus;
import com.reporoast.common.domain.RepoAnalysisResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

/**
 * Service for publishing analysis results back to Redis
 */
@Service
@Slf4j
public class ResultPublisher {

    private static final String REQUEST_PREFIX = "analysis:request:";
    private static final String CACHE_PREFIX = "analysis:cache:";
    private static final Duration CACHE_TTL = Duration.ofHours(24);

    private final RedisTemplate<String, Object> redisTemplate;

    public ResultPublisher(RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    /**
     * Update the status of a request
     */
    public void updateStatus(String requestId, AnalysisStatus status, String message) {
        RepoAnalysisResponse response = RepoAnalysisResponse.builder()
                .requestId(requestId)
                .status(status)
                .message(message)
                .build();

        redisTemplate.opsForValue().set(REQUEST_PREFIX + requestId, response, Duration.ofHours(1));
        log.info("Updated status for {}: {}", requestId, status);
    }

    /**
     * Publish the final result
     */
    public void publishResult(RepoAnalysisResponse response) {
        String requestId = response.getRequestId();
        String repoUrl = response.getRepoUrl();
        String cacheKey = CACHE_PREFIX + generateCacheKey(repoUrl);

        // Update both the request and cache
        redisTemplate.opsForValue().set(REQUEST_PREFIX + requestId, response, CACHE_TTL);
        redisTemplate.opsForValue().set(cacheKey, response, CACHE_TTL);

        log.info("Published result for request: {}", requestId);
    }

    /**
     * Generate a cache key from repository URL
     */
    private String generateCacheKey(String repoUrl) {
        return String.valueOf(repoUrl.hashCode());
    }
}
