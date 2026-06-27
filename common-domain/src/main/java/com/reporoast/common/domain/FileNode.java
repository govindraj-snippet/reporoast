package com.reporoast.common.domain;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Represents a file or directory node in the repository tree
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class FileNode {

    /**
     * Name of the file or directory (e.g., "components" or "App.tsx")
     */
    private String name;

    /**
     * Type of node: "file" or "directory"
     */
    private String type;

    /**
     * Full path from repository root (e.g., "src/components" or "src/App.tsx")
     */
    private String path;

    /**
     * For files, the file extension (e.g., "java", "ts", "md")
     */
    private String extension;

    /**
     * File size in bytes (for files only)
     */
    private Long size;

    /**
     * Child nodes (for directories only)
     */
    private List<FileNode> children;
}
