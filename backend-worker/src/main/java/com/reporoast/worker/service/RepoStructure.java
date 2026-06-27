package com.reporoast.worker.service;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Repository structure fetched from GitHub
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RepoStructure {
    private String owner;
    private String repoName;
    private String description;
    private String language;
    private List<RepoFile> files;
}
