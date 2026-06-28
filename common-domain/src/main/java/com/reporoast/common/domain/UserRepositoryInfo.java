package com.reporoast.common.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * User repository information DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserRepositoryInfo {

    private UUID id;
    private String repoUrl;
    private String repoName;
    private String description;
    private Boolean isPublic;
    private LocalDateTime createdAt;
    private LocalDateTime lastAnalyzedAt;
}
