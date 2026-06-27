package com.reporoast.worker.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.reporoast.common.domain.DiagramComponent;
import com.reporoast.common.domain.DiagramConnection;
import com.reporoast.common.domain.DiagramData;
import dev.langchain4j.model.chat.ChatLanguageModel;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * Service for AI-powered code analysis using LangChain4j
 */
@Service
@Slf4j
public class AIAnalysisService {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Autowired(required = false)
    private ChatLanguageModel chatLanguageModel;

    /**
     * Analyze repository structure and generate roast + diagram
     * Uses real AI integration or falls back to mock implementation
     */
    public AnalysisResult analyzeRepo(RepoStructure structure) {
        log.info("Analyzing repository: {}/{}", structure.getOwner(), structure.getRepoName());

        // Try AI analysis if model is available
        if (chatLanguageModel != null) {
            try {
                return analyzeWithAI(structure);
            } catch (Exception e) {
                log.warn("AI analysis failed, falling back to mock: {}", e.getMessage());
            }
        }

        // Fallback to mock implementation
        return analyzeWithMock(structure);
    }

    /**
     * Analyze using real AI model
     */
    private AnalysisResult analyzeWithAI(RepoStructure structure) {
        log.debug("Using AI model for analysis");

        String prompt = AIPromptTemplates.buildAnalysisPrompt(structure);
        String response = chatLanguageModel.generate(prompt);

        log.debug("AI Response received, parsing JSON...");

        // Clean the response - remove markdown code blocks if present
        String cleanedResponse = cleanAIResponse(response);

        try {
            AIAnalysisResponse aiResponse = objectMapper.readValue(
                    cleanedResponse,
                    AIAnalysisResponse.class
            );

            return AnalysisResult.builder()
                    .roast(aiResponse.roast)
                    .diagram(buildDiagramFromAIResponse(aiResponse))
                    .tips(aiResponse.tips)
                    .build();

        } catch (Exception e) {
            log.error("Failed to parse AI response: {}", e.getMessage());
            log.debug("Raw response: {}", response);
            throw new RuntimeException("Failed to parse AI response", e);
        }
    }

    /**
     * Clean AI response by removing markdown formatting
     */
    private String cleanAIResponse(String response) {
        // Remove markdown code blocks
        response = response.trim();
        if (response.startsWith("```json")) {
            response = response.substring(7);
        } else if (response.startsWith("```")) {
            response = response.substring(3);
        }
        if (response.endsWith("```")) {
            response = response.substring(0, response.length() - 3);
        }
        return response.trim();
    }

    /**
     * Build diagram from AI response
     */
    private DiagramData buildDiagramFromAIResponse(AIAnalysisResponse aiResponse) {
        List<DiagramComponent> components = new ArrayList<>();
        List<DiagramConnection> connections = new ArrayList<>();

        if (aiResponse.components != null) {
            for (AIComponent comp : aiResponse.components) {
                components.add(new DiagramComponent(
                        comp.name,
                        comp.type != null ? comp.type : "component",
                        comp.files != null ? comp.files : List.of(comp.name)
                ));
            }
        }

        if (aiResponse.connections != null) {
            for (AIConnection conn : aiResponse.connections) {
                connections.add(new DiagramConnection(
                        conn.from,
                        conn.to,
                        conn.type != null ? conn.type : "connects"
                ));
            }
        }

        // Ensure we have at least some components
        if (components.isEmpty()) {
            components.add(new DiagramComponent("Source Code", "source", List.of("Code")));
        }

        return DiagramData.builder()
                .components(components)
                .connections(connections)
                .build();
    }

    /**
     * Fallback mock implementation when AI is not available
     */
    private AnalysisResult analyzeWithMock(RepoStructure structure) {
        log.debug("Using mock analysis");

        String roast = AIPromptTemplates.getFallbackRoast(structure);
        DiagramData diagram = generateMockDiagram(structure);
        List<String> tips = generateMockTips();

        return AnalysisResult.builder()
                .roast(roast)
                .diagram(diagram)
                .tips(tips)
                .build();
    }

    /**
     * Generate a mock diagram based on repository structure
     */
    private DiagramData generateMockDiagram(RepoStructure structure) {
        List<DiagramComponent> components = generateTreeComponents(structure.getFiles());
        List<DiagramConnection> connections = generateTreeConnections(components);

        return DiagramData.builder()
                .components(components)
                .connections(connections)
                .build();
    }

    /**
     * Generate components from actual folder structure
     */
    private List<DiagramComponent> generateTreeComponents(List<RepoFile> files) {
        List<DiagramComponent> components = new ArrayList<>();

        for (RepoFile file : files) {
            if ("directory".equals(file.getType())) {
                // Get all file names in this directory
                List<String> childNames = new ArrayList<>();
                if (file.getChildren() != null) {
                    for (RepoFile child : file.getChildren()) {
                        childNames.add(child.getName());
                        // Also add subdirectories as items
                        if ("directory".equals(child.getType()) && child.getChildren() != null) {
                            for (RepoFile subChild : child.getChildren()) {
                                childNames.add(subChild.getName());
                            }
                        }
                    }
                }

                // Limit to top 20 items per folder for readability
                if (childNames.size() > 20) {
                    childNames = childNames.subList(0, 20);
                    childNames.add("... and " + (file.getChildren().size() - 20) + " more");
                }

                components.add(new DiagramComponent(
                        file.getName(),
                        "folder",
                        childNames
                ));

                // Recursively add subdirectories as separate components
                if (file.getChildren() != null) {
                    for (RepoFile child : file.getChildren()) {
                        if ("directory".equals(child.getType())) {
                            List<String> subChildNames = new ArrayList<>();
                            if (child.getChildren() != null) {
                                for (RepoFile subChild : child.getChildren()) {
                                    subChildNames.add(subChild.getName());
                                }
                                if (subChildNames.size() > 15) {
                                    subChildNames = subChildNames.subList(0, 15);
                                    subChildNames.add("... more");
                                }
                            }

                            components.add(new DiagramComponent(
                                    child.getName(),
                                    "subfolder",
                                    subChildNames
                            ));
                        }
                    }
                }
            }
        }

        // If no directories found, add files as components
        if (components.isEmpty()) {
            for (RepoFile file : files) {
                if ("file".equals(file.getType())) {
                    components.add(new DiagramComponent(
                            file.getName(),
                            "file",
                            List.of(file.getName())
                    ));
                }
            }
        }

        // Ensure we have at least some components
        if (components.isEmpty()) {
            components.add(new DiagramComponent("Repository Root", "root", List.of("No files found")));
        }

        return components;
    }

    /**
     * Generate connections showing folder hierarchy
     */
    private List<DiagramConnection> generateTreeConnections(List<DiagramComponent> components) {
        List<DiagramConnection> connections = new ArrayList<>();

        // Create "contains" connections between folders
        for (int i = 0; i < Math.min(components.size() - 1, 15); i++) {
            connections.add(new DiagramConnection(
                    components.get(i).getName(),
                    components.get(i + 1).getName(),
                    "contains"
            ));
        }

        return connections;
    }

    /**
     * Detect architectural components from file structure
     */
    private List<DiagramComponent> detectComponents(List<RepoFile> files) {
        List<DiagramComponent> components = new ArrayList<>();

        boolean hasControllers = hasPattern(files, "controller");
        boolean hasServices = hasPattern(files, "service");
        boolean hasModels = hasPattern(files, "model") || hasPattern(files, "entity");
        boolean hasRepository = hasPattern(files, "repository") || hasPattern(files, "dao");
        boolean hasUtils = hasPattern(files, "util") || hasPattern(files, "helper");

        if (hasControllers) {
            components.add(new DiagramComponent("Controllers", "controller", List.of("Controllers")));
        }
        if (hasServices) {
            components.add(new DiagramComponent("Services", "service", List.of("Services")));
        }
        if (hasModels) {
            components.add(new DiagramComponent("Models", "model", List.of("Models")));
        }
        if (hasRepository) {
            components.add(new DiagramComponent("Repositories", "repository", List.of("Repositories")));
        }
        if (hasUtils) {
            components.add(new DiagramComponent("Utils", "util", List.of("Utils")));
        }

        // Always add database as it's common
        components.add(new DiagramComponent("Database", "database", List.of("Database")));

        // If no patterns found, add a generic component
        if (components.isEmpty()) {
            components.add(new DiagramComponent("Source", "source", List.of("Source Code")));
        }

        return components;
    }

    /**
     * Check if files contain a specific pattern
     */
    private boolean hasPattern(List<RepoFile> files, String pattern) {
        for (RepoFile file : files) {
            if (file.getName().toLowerCase().contains(pattern)) {
                return true;
            }
            if (file.getChildren() != null && !file.getChildren().isEmpty()) {
                if (hasPattern(file.getChildren(), pattern)) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Generate connections between components
     */
    private List<DiagramConnection> generateConnections(List<DiagramComponent> components) {
        List<DiagramConnection> connections = new ArrayList<>();

        for (int i = 0; i < components.size() - 1; i++) {
            connections.add(new DiagramConnection(
                    components.get(i).getName(),
                    components.get(i + 1).getName(),
                    "uses"
            ));
        }

        // Connect last component to database
        if (!components.isEmpty()) {
            String lastComponent = components.get(components.size() - 1).getName();
            if (!lastComponent.equals("Database")) {
                connections.add(new DiagramConnection(lastComponent, "Database", "queries"));
            }
        }

        return connections;
    }

    /**
     * Generate mock improvement tips
     */
    private List<String> generateMockTips() {
        return Arrays.asList(
                "Consider adding unit tests - currently detected: 0%",
                "Add API documentation with Swagger/OpenAPI",
                "Implement proper error handling with custom exceptions",
                "Add logging for debugging and monitoring",
                "Consider implementing CI/CD pipeline",
                "Review and optimize dependency usage"
        );
    }

    /**
     * Inner class for parsing AI response
     */
    private static class AIAnalysisResponse {
        public String roast;
        public List<AIComponent> components;
        public List<AIConnection> connections;
        public List<String> tips;
    }

    private static class AIComponent {
        public String name;
        public String type;
        public List<String> files;
    }

    private static class AIConnection {
        public String from;
        public String to;
        public String type;
    }
}
