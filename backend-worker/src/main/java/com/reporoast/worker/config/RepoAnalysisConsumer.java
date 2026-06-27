package com.reporoast.worker.config;

import com.reporoast.common.domain.AnalysisStatus;
import com.reporoast.common.domain.FileNode;
import com.reporoast.common.domain.RepoAnalysisRequest;
import com.reporoast.common.domain.RepoAnalysisResponse;
import com.reporoast.worker.service.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Kafka consumer that processes repository analysis requests
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class RepoAnalysisConsumer {

    private final GitHubService githubService;
    private final AIAnalysisService aiService;
    private final ResultPublisher resultPublisher;

    /**
     * Listen to the repo-analysis topic and process requests
     */
    @KafkaListener(
            topics = "repo-analysis",
            groupId = "repo-analysis-workers",
            containerFactory = "kafkaListenerContainerFactory"
    )
    public void handleAnalysis(
            @Payload RepoAnalysisRequest request,
            Acknowledgment acknowledgment) {

        String requestId = request.getRequestId();
        log.info("Processing analysis request: {}", requestId);

        try {
            // Update status to PROCESSING
            resultPublisher.updateStatus(requestId, AnalysisStatus.PROCESSING,
                    "We're reading your code... 📖");

            // Fetch repository structure from GitHub
            RepoStructure structure = githubService.fetchRepoStructure(request);
            log.info("Fetched structure for {}/{}", structure.getOwner(), structure.getRepoName());

            // Convert RepoFile list to FileNode list for the response
            List<FileNode> directoryTree = convertToFileNodes(structure.getFiles());

            // Analyze with AI (mock implementation for Phase 3)
            AnalysisResult result = aiService.analyzeRepo(structure);

            // Build and publish response
            RepoAnalysisResponse response = RepoAnalysisResponse.builder()
                    .requestId(requestId)
                    .repoUrl(request.getRepoUrl())
                    .status(AnalysisStatus.COMPLETED)
                    .message("Roast complete! 🔥")
                    .diagram(result.getDiagram())
                    .directoryTree(directoryTree)
                    .roast(result.getRoast())
                    .tips(result.getTips())
                    .completedAt(LocalDateTime.now())
                    .build();

            resultPublisher.publishResult(response);

            log.info("Successfully processed request: {}", requestId);

            // Acknowledge the message
            if (acknowledgment != null) {
                acknowledgment.acknowledge();
            }

        } catch (Exception e) {
            log.error("Analysis failed for request: {}", requestId, e);

            // Update status to FAILED
            resultPublisher.updateStatus(requestId, AnalysisStatus.FAILED,
                    "Analysis failed: " + e.getMessage());

            // Acknowledge anyway to move to next message
            if (acknowledgment != null) {
                acknowledgment.acknowledge();
            }
        }
    }

    /**
     * Convert RepoFile list to FileNode list for API response
     */
    private List<FileNode> convertToFileNodes(List<RepoFile> repoFiles) {
        if (repoFiles == null) {
            return List.of();
        }

        return repoFiles.stream()
                .map(this::convertToFileNode)
                .collect(Collectors.toList());
    }

    /**
     * Convert a single RepoFile to FileNode
     */
    private FileNode convertToFileNode(RepoFile repoFile) {
        FileNode.FileNodeBuilder builder = FileNode.builder()
                .name(repoFile.getName())
                .path(repoFile.getPath())
                .type(repoFile.getType());

        // Add file-specific properties
        if ("file".equals(repoFile.getType())) {
            // Extract extension from file name
            String name = repoFile.getName();
            String extension = null;
            if (name != null && name.contains(".")) {
                extension = name.substring(name.lastIndexOf(".") + 1);
            }
            builder.extension(extension)
                    .size(repoFile.getSize());
        } else if ("directory".equals(repoFile.getType()) && repoFile.getChildren() != null) {
            // Recursively convert children
            List<FileNode> children = repoFile.getChildren().stream()
                    .map(this::convertToFileNode)
                    .collect(Collectors.toList());
            builder.children(children);
        }

        return builder.build();
    }
}
