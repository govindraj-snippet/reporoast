package com.reporoast.worker.service;

import lombok.experimental.UtilityClass;

/**
 * Prompt templates for AI code analysis
 */
@UtilityClass
public class AIPromptTemplates {

    /**
     * Main analysis prompt template
     */
    public static String buildAnalysisPrompt(RepoStructure structure) {
        return String.format("""
                You are a witty code reviewer with expertise in software architecture. Analyze this repository:

                Repository: %s/%s
                Language: %s
                Description: %s

                File Structure:
                %s

                Your task is to provide:
                1. A humorous but insightful roast of the codebase (1-2 paragraphs, be witty but not mean)
                2. Create a hierarchical diagram showing the ACTUAL folder structure with:
                   - Each top-level folder as a separate component
                   - Important subfolders as their own components
                   - List key files (up to 10) within each folder in the "files" array
                   - Use "contains" connections to show parent-child folder relationships
                   - Type should be "folder" for all directories
                   - Show the REAL folder names from the file structure
                3. Provide 3-5 specific, actionable improvement tips

                Format your response as valid JSON exactly like this:
                {
                  "roast": "Your witty roast here...",
                  "components": [
                    {"name": "src", "type": "folder", "files": ["src/main", "src/components"]},
                    {"name": "src/main", "type": "folder", "files": ["java", "resources"]},
                    {"name": "src/main/java", "type": "folder", "files": ["com/example"]},
                    {"name": "components", "type": "folder", "files": ["Header.tsx", "Footer.tsx"]}
                  ],
                  "connections": [
                    {"from": "src", "to": "src/main", "type": "contains"},
                    {"from": "src/main", "to": "src/main/java", "type": "contains"},
                    {"from": "src", "to": "components", "type": "contains"}
                  ],
                  "tips": [
                    "Add comprehensive unit tests",
                    "Consider implementing a caching layer",
                    "Document your API endpoints"
                  ]
                }

                IMPORTANT - Diagram Requirements:
                - Create ONE component for EACH folder in the repository (up to 15 most important folders)
                - The "files" array should list child folders and key files within that folder
                - Create "contains" connections from parent folders to child folders
                - Show the actual folder names from the file structure provided
                - Group related files (like all .tsx files in components folder) together

                Rules:
                - Return ONLY valid JSON, no markdown formatting, no explanations
                - Components MUST use actual folder names from the structure above
                - Connections MUST show parent-child relationships with "contains" type
                - Roast should be funny but constructive
                - Tips should be specific and actionable
                """,
                structure.getOwner(),
                structure.getRepoName(),
                structure.getLanguage() != null ? structure.getLanguage() : "Unknown",
                structure.getDescription() != null ? structure.getDescription() : "No description",
                formatFileStructure(structure.getFiles())
        );
    }

    /**
     * Format file structure for prompt
     */
    private static String formatFileStructure(java.util.List<RepoFile> files) {
        if (files == null || files.isEmpty()) {
            return "No files found";
        }

        StringBuilder sb = new StringBuilder();
        for (RepoFile file : files) {
            formatFile(file, 0, sb);
        }
        return sb.toString();
    }

    /**
     * Recursively format file tree
     */
    private static void formatFile(RepoFile file, int depth, StringBuilder sb) {
        String indent = "  ".repeat(depth);
        String typeIndicator = "directory".equals(file.getType()) ? "/" : "";

        sb.append(indent).append("- ").append(file.getName()).append(typeIndicator).append("\n");

        if (file.getChildren() != null && !file.getChildren().isEmpty()) {
            for (RepoFile child : file.getChildren()) {
                formatFile(child, depth + 1, sb);
            }
        }
    }

    /**
     * Fallback roast when AI is not available
     */
    public static String getFallbackRoast(RepoStructure structure) {
        String language = structure.getLanguage();
        String repoName = structure.getRepoName();

        if (language == null) {
            language = "Unknown";
        }

        return switch (language) {
            case "JavaScript", "TypeScript" ->
                String.format("This %s code looks like it survived a dependency hell explosion. 🧟 " +
                        "Half the packages are probably abandoned and the other half are broken. " +
                        "But hey, at least it compiles... sometimes. Good luck maintaining %s! 🔥",
                        language, repoName);
            case "Java" ->
                String.format("Ah, another %s project with more AbstractFactoryFactory " +
                        "classes than actual bugs. The Spring dependency injection is so deep, " +
                        "you need a spelunker to find the main method. At least it's enterprise-ready! ☕🔥",
                        language);
            case "Python" ->
                String.format("This %s code has more import errors than working features. " +
                        "The dependencies are probably conflicting via version hell, " +
                        "and the code structure is as chaotic as a junior dev's first commit. 🐍🔥",
                        language);
            default ->
                String.format("This %s code is a masterpiece of 'just working.' " +
                        "No tests, no docs, no problem... until production. " +
                        "Your future self will hate current you! 💀🔥",
                        language);
        };
    }
}
