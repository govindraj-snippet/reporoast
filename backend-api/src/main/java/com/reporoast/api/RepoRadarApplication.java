package com.reporoast.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * RepoRoast Backend API Application
 * REST API that handles repository analysis requests
 */
@SpringBootApplication
public class RepoRadarApplication {

    public static void main(String[] args) {
        SpringApplication.run(RepoRadarApplication.class, args);
    }

}
