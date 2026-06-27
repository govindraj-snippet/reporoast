package com.reporoast.worker.service;

import com.reporoast.common.domain.RepoAnalysisRequest;
import lombok.extern.slf4j.Slf4j;
import org.kohsuke.github.GHRepository;
import org.kohsuke.github.GHTree;
import org.kohsuke.github.GHTreeEntry;
import org.kohsuke.github.GitHub;
import org.kohsuke.github.GitHubBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

/**
 * Service for fetching repository structure from GitHub
 */
@Service
@Slf4j
public class GitHubService {

    @Value("${github.token:}")
    private String githubToken;

    /**
     * Fetch the repository structure from GitHub
     */
    public RepoStructure fetchRepoStructure(RepoAnalysisRequest request) throws IOException {
        String owner = request.getOwner();
        String repoName = request.getRepoName();

        log.info("Fetching repo: {}/{}", owner, repoName);

        GitHub github = getGitHub();
        GHRepository repository = github.getRepository(owner + "/" + repoName);

        List<RepoFile> files = fetchFileTree(repository);

        String language = repository.getLanguage();
        if (language == null) {
            language = "Unknown";
        }

        return RepoStructure.builder()
                .owner(owner)
                .repoName(repoName)
                .description(repository.getDescription())
                .language(language)
                .files(files)
                .build();
    }

    /**
     * Recursively fetch the file tree with full hierarchy
     */
    private List<RepoFile> fetchFileTree(GHRepository repository) throws IOException {
        List<RepoFile> files = new ArrayList<>();

        // Get default branch tree
        String defaultBranch = repository.getDefaultBranch();
        GHTree tree = repository.getTreeRecursive(defaultBranch, 10); // Go 10 levels deep for complete structure

        for (GHTreeEntry entry : tree.getTree()) {
            if (entry.getType().equals("tree")) {
                // For directories, fetch children recursively
                List<RepoFile> children = fetchDirectoryChildren(repository, entry.getPath(), 2);
                files.add(RepoFile.builder()
                        .name(entry.getPath())
                        .type("directory")
                        .children(children)
                        .path(entry.getPath())
                        .build());
            } else {
                files.add(RepoFile.builder()
                        .name(entry.getPath())
                        .type("file")
                        .path(entry.getPath())
                        .size(entry.getSize())
                        .build());
            }
        }
        return files;
    }

    /**
     * Recursively fetch directory children
     */
    private List<RepoFile> fetchDirectoryChildren(GHRepository repository, String path, int depth) throws IOException {
        List<RepoFile> children = new ArrayList<>();

        if (depth <= 0) {
            return children;
        }

        try {
            GHTree tree = repository.getTreeRecursive(path, 1);
            if (tree == null || tree.getTree() == null) {
                return children;
            }

            for (GHTreeEntry entry : tree.getTree()) {
                String entryPath = entry.getPath();
                // Extract name from path (last part after /)
                String name = entryPath.contains("/") ?
                    entryPath.substring(entryPath.lastIndexOf("/") + 1) : entryPath;

                if (entry.getType().equals("tree")) {
                    List<RepoFile> subChildren = fetchDirectoryChildren(repository, entryPath, depth - 1);
                    children.add(RepoFile.builder()
                            .name(name) // Just folder name
                            .type("directory")
                            .path(entryPath) // Full path
                            .children(subChildren)
                            .build());
                } else {
                    children.add(RepoFile.builder()
                            .name(name) // Just file name
                            .type("file")
                            .path(entryPath) // Full path
                            .size(entry.getSize())
                            .build());
                }
            }
        } catch (Exception e) {
            log.warn("Could not fetch children for path: {}", path);
        }

        return children;
    }

    /**
     * Get GitHub client with optional token
     */
    private GitHub getGitHub() throws IOException {
        if (githubToken != null && !githubToken.isEmpty()) {
            return new GitHubBuilder().withOAuthToken(githubToken).build();
        }
        return new GitHubBuilder().build();
    }
}
