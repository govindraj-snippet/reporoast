package com.reporoast.api.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

/**
 * Kafka configuration for RepoRoast
 */
@Configuration
public class KafkaConfig {

    public static final String REPO_ANALYSIS_TOPIC = "repo-analysis";

    /**
     * Create the repo-analysis topic if it doesn't exist
     */
    @Bean
    public NewTopic repoAnalysisTopic() {
        return TopicBuilder.name(REPO_ANALYSIS_TOPIC)
                .partitions(3)
                .replicas(1)
                .build();
    }
}
