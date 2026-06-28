package com.reporoast.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * RepoRoast Backend API Application
 * REST API that handles repository analysis requests and authentication
 */
@SpringBootApplication
@EnableJpaRepositories(basePackages = "com.reporoast.api.repository")
@EntityScan(basePackages = "com.reporoast.common.domain")
@EnableScheduling
public class RepoRadarApplication {

    public static void main(String[] args) {
        SpringApplication.run(RepoRadarApplication.class, args);
    }

}
