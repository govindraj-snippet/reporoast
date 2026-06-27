package com.reporoast.api.domain;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Pattern;
import lombok.Data;

/**
 * Request to analyze a GitHub repository
 */
@Data
public class RepoRequest {

    @NotBlank(message = "Repository URL is required")
    @Pattern(regexp = "^https://github\\.com/[\\w-]+/[\\w.-]+/?$",
             message = "Invalid GitHub URL. Format: https://github.com/owner/repo")
    private String repoUrl;

    /**
     * Extracts the owner from the GitHub URL
     */
    public String getOwner() {
        String[] parts = repoUrl.split("github.com/")[1].split("/");
        return parts[0];
    }

    /**
     * Extracts the repository name from the GitHub URL
     */
    public String getRepoName() {
        String[] parts = repoUrl.split("github.com/")[1].split("/");
        return parts[1].replace("/", "");
    }
}
