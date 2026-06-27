package com.reporoast.worker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * RepoRoast Backend Worker Application
 * Kafka consumer that processes repository analysis requests
 */
@SpringBootApplication
public class RepoRoastWorkerApplication {

    public static void main(String[] args) {
        SpringApplication.run(RepoRoastWorkerApplication.class, args);
    }

}
