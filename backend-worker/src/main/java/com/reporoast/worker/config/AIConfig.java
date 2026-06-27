package com.reporoast.worker.config;

import dev.langchain4j.model.chat.ChatLanguageModel;
import dev.langchain4j.model.openai.OpenAiChatModel;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration for AI model integration using LangChain4j
 */
@Configuration
@Slf4j
public class AIConfig {

    @Value("${ai.api-key:}")
    private String apiKey;

    @Value("${ai.model:gpt-4o-mini}")
    private String modelName;

    @Value("${ai.temperature:0.8}")
    private Double temperature;

    @Value("${ai.max-tokens:2000}")
    private Integer maxTokens;

    @Value("${ai.timeout:60}")
    private Integer timeout;

    @Value("${ai.log-responses:false}")
    private Boolean logResponses;

    @Value("${ai.base-url:https://api.openai.com/v1}")
    private String baseUrl;

    /**
     * Create ChatLanguageModel bean for AI interactions
     * Uses OpenAI API with configurable parameters
     */
    @Bean
    @ConditionalOnExpression("'${ai.api-key:}' != '' and '${ai.api-key:}' != null")
    public ChatLanguageModel chatLanguageModel() {
        log.info("Initializing AI Model: {}", modelName);

        if (apiKey == null || apiKey.isEmpty()) {
            throw new IllegalStateException("AI API key not configured");
        }

        try {
            ChatLanguageModel model = OpenAiChatModel.builder()
                    .apiKey(apiKey)
                    .modelName(modelName)
                    .temperature(temperature)
                    .maxTokens(maxTokens)
                    .timeout(java.time.Duration.ofSeconds(timeout))
                    .logResponses(logResponses)
                    .baseUrl(baseUrl)
                    .build();

            log.info("AI Model '{}' initialized successfully", modelName);
            return model;

        } catch (Exception e) {
            log.error("Failed to initialize AI Model: {}", e.getMessage(), e);
            throw new IllegalStateException("Failed to initialize AI Model", e);
        }
    }
}
