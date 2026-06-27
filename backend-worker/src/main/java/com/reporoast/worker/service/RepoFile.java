package com.reporoast.worker.service;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Represents a file or directory in the repository
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RepoFile {
    private String name;       // Just the file/folder name (e.g., "components")
    private String path;       // Full path (e.g., "src/components")
    private String type;       // "directory" or "file"
    private Long size;         // File size in bytes
    private List<RepoFile> children;  // For directories
}
