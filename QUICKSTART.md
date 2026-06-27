# RepoRoast - Quick Start Implementation Guide

This guide gets you from zero to a working RepoRoast application as quickly as possible.

---

## Part 1: Infrastructure Setup (5 minutes)

### Step 1: Start Kafka and Redis

Create `docker-compose.yml` in your project root:

```yaml
version: '3.8'
services:
  zookeeper:
    image: confluentinc/cp-zookeeper:7.4.0
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181

  kafka:
    image: confluentinc/cp-kafka:7.4.0
    depends_on:
      - zookeeper
    ports:
      - "9092:9092"
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://localhost:9092
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
```

Run:
```bash
docker-compose up -d
```

---

## Part 2: Backend API - Spring Boot (20 minutes)

### Step 1: Create Spring Boot Project

Use Spring Initializr: https://start.spring.io/

**Project Settings:**
- Group: `com.reporoast`
- Artifact: `backend-api`
- Java: 17+
- Packaging: Jar

**Dependencies:**
- Spring Web
- Spring for Apache Kafka
- Spring Data Redis
- Lombok
- Validation

### Step 2: Configure application.yml

**src/main/resources/application.yml:**
```yaml
server:
  port: 8080

spring:
  application:
    name: repo-roast-api
  kafka:
    bootstrap-servers: localhost:9092
    producer:
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.springframework.kafka.support.serializer.JsonSerializer
  data:
    redis:
      host: localhost
      port: 6379
```

### Step 3: Create Domain Models

**com/reporoast/domain/RepoRequest.java:**
```java
package com.reporoast.domain;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RepoRequest {
    @NotBlank(message = "Repository URL is required")
    private String repoUrl;
}
```

**com/reporoast/domain/AnalysisStatus.java:**
```java
package com.reporoast.domain;

public enum AnalysisStatus {
    PENDING,
    PROCESSING,
    COMPLETED,
    FAILED
}
```

**com/reporoast/domain/RepoAnalysisResponse.java:**
```java
package com.reporoast.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RepoAnalysisResponse {
    private String requestId;
    private String repoUrl;
    private AnalysisStatus status;
    private String message;
    private DiagramData diagram;
    private String roast;
    private List<String> tips;
    private LocalDateTime completedAt;
}
```

### Step 4: Create Controller

**com/reporoast/controller/RepoAnalysisController.java:**
```java
package com.reporoast.controller;

import com.reporoast.domain.RepoAnalysisResponse;
import com.reporoast.domain.RepoRequest;
import com.reporoast.service.RepoAnalysisService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/repo")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class RepoAnalysisController {

    private final RepoAnalysisService analysisService;

    @PostMapping("/analyze")
    public ResponseEntity<RepoAnalysisResponse> analyze(@Valid @RequestBody RepoRequest request) {
        return ResponseEntity.ok(analysisService.submitAnalysis(request));
    }

    @GetMapping("/status/{requestId}")
    public ResponseEntity<RepoAnalysisResponse> getStatus(@PathVariable String requestId) {
        RepoAnalysisResponse response = analysisService.getStatus(requestId);
        if (response == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(response);
    }
}
```

### Step 5: Create Service

**com/reporoast/service/RepoAnalysisService.java:**
```java
package com.reporoast.service;

import com.reporoast.domain.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class RepoAnalysisService {

    private final KafkaTemplate<String, RepoAnalysisRequest> kafkaTemplate;
    private final RedisTemplate<String, RepoAnalysisResponse> redisTemplate;

    public RepoAnalysisResponse submitAnalysis(RepoRequest request) {
        String requestId = UUID.randomUUID().toString();
        String cacheKey = "repo:" + request.getRepoUrl();

        // Check cache first
        RepoAnalysisResponse cached = redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            log.info("Cache hit for: {}", request.getRepoUrl());
            return cached;
        }

        // Create pending response
        RepoAnalysisResponse response = RepoAnalysisResponse.builder()
                .requestId(requestId)
                .repoUrl(request.getRepoUrl())
                .status(AnalysisStatus.PENDING)
                .message("Your repo is being roasted... 🍖")
                .build();

        // Cache pending status
        redisTemplate.opsForValue().set(requestId, response, Duration.ofHours(1));

        // Send to Kafka
        RepoAnalysisRequest analysisRequest = RepoAnalysisRequest.builder()
                .requestId(requestId)
                .repoUrl(request.getRepoUrl())
                .build();

        kafkaTemplate.send("repo-analysis", analysisRequest);
        log.info("Sent analysis request to Kafka: {}", requestId);

        return response;
    }

    public RepoAnalysisResponse getStatus(String requestId) {
        return redisTemplate.opsForValue().get(requestId);
    }

    public void updateResult(RepoAnalysisResponse response) {
        String requestId = response.getRequestId();
        String cacheKey = "repo:" + response.getRepoUrl();

        redisTemplate.opsForValue().set(requestId, response, Duration.ofHours(24));
        redisTemplate.opsForValue().set(cacheKey, response, Duration.ofHours(24));

        log.info("Updated result for request: {}", requestId);
    }
}
```

### Step 6: Kafka Message Model

**com/reporoast/domain/RepoAnalysisRequest.java:**
```java
package com.reporoast.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RepoAnalysisRequest {
    private String requestId;
    private String repoUrl;
}
```

### Step 7: Redis Configuration

**com/reporoast/config/RedisConfig.java:**
```java
package com.reporoast.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

@Configuration
public class RedisConfig {

    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory connectionFactory) {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(connectionFactory);
        template.setKeySerializer(new StringRedisSerializer());
        template.setValueSerializer(new GenericJackson2JsonRedisSerializer());
        return template;
    }
}
```

Run the API:
```bash
./mvnw spring-boot:run
```

---

## Part 3: Backend Worker - Spring Boot (25 minutes)

### Step 1: Create Worker Project

Same as API, but with additional dependencies:
- Spring for Apache Kafka
- Lombok
- (Add manually later): GitHub API, LangChain4j

### Step 2: Configure application.yml

**src/main/resources/application.yml:**
```yaml
spring:
  application:
    name: repo-roast-worker
  kafka:
    bootstrap-servers: localhost:9092
    consumer:
      group-id: repo-analysis-workers
      key-deserializer: org.apache.kafka.common.serialization.StringDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.JsonDeserializer
      properties:
        spring.json.trusted.packages: "*"

github:
  token: ${GITHUB_TOKEN:}

ai:
  api-key: ${OPENAI_API_KEY:}
  model: gpt-4
```

### Step 3: Create Kafka Consumer

**com/reporoast/worker/RepoAnalysisConsumer.java:**
```java
package com.reporoast.worker;

import com.reporoast.domain.*;
import com.reporoast.worker.service.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class RepoAnalysisConsumer {

    private final GitHubService githubService;
    private final AIAnalysisService aiService;
    private final ResultPublisher resultPublisher;

    @KafkaListener(topics = "repo-analysis", groupId = "repo-analysis-workers")
    public void handleAnalysis(RepoAnalysisRequest request) {
        try {
            log.info("Processing analysis request: {}", request.getRequestId());

            // Update status to PROCESSING
            resultPublisher.updateStatus(request.getRequestId(), AnalysisStatus.PROCESSING,
                    "We're reading your code... 📖");

            // Fetch repository structure
            var structure = githubService.fetchRepoStructure(request.getRepoUrl());

            // Analyze with AI
            var result = aiService.analyzeRepo(structure);

            // Build and publish response
            RepoAnalysisResponse response = RepoAnalysisResponse.builder()
                    .requestId(request.getRequestId())
                    .repoUrl(request.getRepoUrl())
                    .status(AnalysisStatus.COMPLETED)
                    .message("Roast complete! 🔥")
                    .diagram(result.getDiagram())
                    .roast(result.getRoast())
                    .tips(result.getTips())
                    .completedAt(java.time.LocalDateTime.now())
                    .build();

            resultPublisher.publishResult(response);

        } catch (Exception e) {
            log.error("Analysis failed for request: {}", request.getRequestId(), e);
            resultPublisher.updateStatus(request.getRequestId(), AnalysisStatus.FAILED,
                    "Failed: " + e.getMessage());
        }
    }
}
```

### Step 4: GitHub Service

**com/reporoast/worker/service/GitHubService.java:**
```java
package com.reporoast.worker.service;

import lombok.extern.slf4j.Slf4j;
import org.kohsuke.github.*;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.*;

@Service
@Slf4j
public class GitHubService {

    private GitHub getGitHub() {
        String token = System.getenv("GITHUB_TOKEN");
        if (token != null && !token.isEmpty()) {
            return new GitHubBuilder().withOAuthToken(token).build();
        }
        return new GitHubBuilder().build();
    }

    public RepoStructure fetchRepoStructure(String repoUrl) throws IOException {
        // Parse URL: https://github.com/owner/repo
        String[] parts = repoUrl.split("github.com/")[1].split("/");
        String owner = parts[0];
        String repoName = parts[1];

        log.info("Fetching repo: {}/{}", owner, repoName);

        GitHub github = getGitHub();
        GHRepository repository = github.getRepository(owner + "/" + repoName);

        List<RepoFile> files = fetchFileTree(repository, "", 0);

        return RepoStructure.builder()
                .owner(owner)
                .repoName(repoName)
                .description(repository.getDescription())
                .language(repository.getPrimaryLanguage() != null ?
                        repository.getPrimaryLanguage().toString() : "Unknown")
                .files(files)
                .build();
    }

    private List<RepoFile> fetchFileTree(GHRepository repository, String path, int depth) throws IOException {
        List<RepoFile> files = new ArrayList<>();
        if (depth > 5) return files; // Limit depth

        GHTree tree = repository.getTree(path, true);
        for (GHTreeEntry entry : tree.getTree()) {
            if (entry.getType() == GHTreeEntry.Type.TREE) {
                files.add(RepoFile.builder()
                        .name(entry.getPath())
                        .type("directory")
                        .children(fetchFileTree(repository, entry.getPath(), depth + 1))
                        .build());
            } else {
                files.add(RepoFile.builder()
                        .name(entry.getPath())
                        .type("file")
                        .size(entry.getSize())
                        .build());
            }
        }
        return files;
    }
}
```

### Step 5: Add GitHub API Dependency

**pom.xml:**
```xml
<dependency>
    <groupId>org.kohsuke</groupId>
    <artifactId>github-api</artifactId>
    <version>1.318</version>
</dependency>
```

### Step 6: AI Analysis Service

**com/reporoast/worker/service/AIAnalysisService.java:**
```java
package com.reporoast.worker.service;

import com.reporoast.domain.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIAnalysisService {

    private static final String PROMPT_TEMPLATE = """
            You are a code reviewer with a wicked sense of humor. Analyze this repository:

            Repository: %s/%s
            Language: %s
            Description: %s

            File Structure:
            %s

            Provide:
            1. A brutal but funny roast of the code structure
            2. Identify main architectural components
            3. Suggest 3-5 specific improvements

            Format your response as JSON:
            {
              "roast": "witty critique here",
              "components": [
                {"name": "Controllers", "files": [...], "type": "controller"},
                {"name": "Services", "files": [...], "type": "service"}
              ],
              "connections": [
                {"from": "Controllers", "to": "Services", "type": "uses"}
              ],
              "tips": ["tip1", "tip2", "tip3"]
            }
            """;

    public AnalysisResult analyzeRepo(RepoStructure structure) {
        String prompt = String.format(PROMPT_TEMPLATE,
                structure.getOwner(), structure.getRepoName(),
                structure.getLanguage(),
                structure.getDescription(),
                formatFileStructure(structure.getFiles()));

        // TODO: Replace with actual AI call
        // For now, return mock data
        return getMockResult(structure);
    }

    private String formatFileStructure(List<RepoFile> files) {
        return files.stream()
                .map(this::formatFile)
                .reduce((a, b) -> a + "\n" + b)
                .orElse("");
    }

    private String formatFile(RepoFile file) {
        if ("directory".equals(file.getType())) {
            return "📁 " + file.getName() + "/\n" +
                    file.getChildren().stream()
                            .map(this::formatFile)
                            .map(s -> "  " + s)
                            .reduce((a, b) -> a + "\n" + b)
                            .orElse("");
        }
        return "📄 " + file.getName() + " (" + file.getSize() + " bytes)";
    }

    private AnalysisResult getMockResult(RepoStructure structure) {
        return AnalysisResult.builder()
                .roast("This " + structure.getLanguage() + " code is like spaghetti - " +
                        "tasty but all tangled up! 🔥")
                .diagram(DiagramData.builder()
                        .components(List.of(
                                new DiagramComponent("Controllers", "controller", List.of()),
                                new DiagramComponent("Services", "service", List.of()),
                                new DiagramComponent("Database", "database", List.of())
                        ))
                        .connections(List.of(
                                new DiagramConnection("Controllers", "Services", "uses"),
                                new DiagramConnection("Services", "Database", "queries")
                        ))
                        .build())
                .tips(List.of(
                        "Consider separating business logic from controllers",
                        "Add validation layers for better error handling",
                        "Document your APIs with Swagger/OpenAPI"
                ))
                .build();
    }
}
```

### Step 7: Result Publisher

**com/reporoast/worker/service/ResultPublisher.java:**
```java
package com.reporoast.worker.service;

import com.reporoast.domain.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResultPublisher {

    private final RedisTemplate<String, RepoAnalysisResponse> redisTemplate;

    public void updateStatus(String requestId, AnalysisStatus status, String message) {
        RepoAnalysisResponse response = RepoAnalysisResponse.builder()
                .requestId(requestId)
                .status(status)
                .message(message)
                .build();

        redisTemplate.opsForValue().set(requestId, response, Duration.ofHours(1));
        log.info("Updated status for {}: {}", requestId, status);
    }

    public void publishResult(RepoAnalysisResponse response) {
        String requestId = response.getRequestId();
        String cacheKey = "repo:" + response.getRepoUrl();

        redisTemplate.opsForValue().set(requestId, response, Duration.ofHours(24));
        redisTemplate.opsForValue().set(cacheKey, response, Duration.ofHours(24));

        log.info("Published result for request: {}", requestId);
    }
}
```

### Step 8: Add Missing Domain Classes

**com/reporoast/domain/RepoStructure.java:**
```java
package com.reporoast.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RepoStructure {
    private String owner;
    private String repoName;
    private String description;
    private String language;
    private List<RepoFile> files;
}
```

**com/reporoast/domain/RepoFile.java:**
```java
package com.reporoast.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RepoFile {
    private String name;
    private String type;
    private Long size;
    private List<RepoFile> children;
}
```

**com/reporoast/domain/AnalysisResult.java:**
```java
package com.reporoast.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalysisResult {
    private String roast;
    private DiagramData diagram;
    private List<String> tips;
}
```

**com/reporoast/domain/DiagramData.java:**
```java
package com.reporoast.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DiagramData {
    private List<DiagramComponent> components;
    private List<DiagramConnection> connections;
}
```

**com/reporoast/domain/DiagramComponent.java:**
```java
package com.reporoast.domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DiagramComponent {
    private String name;
    private String type;
    private List<String> files;
}
```

**com/reporoast/domain/DiagramConnection.java:**
```java
package com.reporoast.domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DiagramConnection {
    private String from;
    private String to;
    private String type;
}
```

Run the worker:
```bash
./mvnw spring-boot:run
```

---

## Part 4: Frontend - React + TypeScript (20 minutes)

### Step 1: Create React App

```bash
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm install reactflow lucide-react
```

### Step 2: Configure Vite

**vite.config.ts:**
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000
  }
})
```

### Step 3: Create Types

**src/types.ts:**
```typescript
export type AnalysisStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface DiagramComponent {
  name: string;
  type: string;
  files: string[];
}

export interface DiagramConnection {
  from: string;
  to: string;
  type: string;
}

export interface DiagramData {
  components: DiagramComponent[];
  connections: DiagramConnection[];
}

export interface AnalysisResponse {
  requestId: string;
  repoUrl: string;
  status: AnalysisStatus;
  message: string;
  diagram?: DiagramData;
  roast?: string;
  tips?: string[];
  completedAt?: string;
}
```

### Step 4: Create API Service

**src/api.ts:**
```typescript
import type { AnalysisResponse } from './types';

const API_BASE = 'http://localhost:8080/api';

export async function submitAnalysis(repoUrl: string): Promise<AnalysisResponse> {
  const response = await fetch(`${API_BASE}/repo/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repoUrl })
  });
  if (!response.ok) throw new Error('Failed to submit analysis');
  return response.json();
}

export async function pollStatus(requestId: string): Promise<AnalysisResponse> {
  const response = await fetch(`${API_BASE}/repo/status/${requestId}`);
  if (!response.ok) throw new Error('Failed to get status');
  return response.json();
}
```

### Step 5: Create Main App

**src/App.tsx:**
```typescript
import { useState, useEffect } from 'react';
import { submitAnalysis, pollStatus } from './api';
import type { AnalysisResponse } from './types';
import RepoInput from './components/RepoInput';
import LoadingRoast from './components/LoadingRoast';
import DiagramView from './components/DiagramView';
import RoastCard from './components/RoastCard';

function App() {
  const [requestId, setRequestId] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!requestId || analysis?.status === 'COMPLETED' || analysis?.status === 'FAILED') return;

    const interval = setInterval(async () => {
      try {
        const status = await pollStatus(requestId);
        setAnalysis(status);
      } catch (err) {
        setError('Failed to fetch status');
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [requestId, analysis]);

  const handleSubmit = async (repoUrl: string) => {
    setError(null);
    try {
      const response = await submitAnalysis(repoUrl);
      setRequestId(response.requestId);
      setAnalysis(response);
    } catch (err) {
      setError('Failed to submit repository');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <header className="p-6 text-center">
        <h1 className="text-5xl font-bold text-white mb-2">🔥 RepoRoast</h1>
        <p className="text-gray-300">Get your code roasted by AI</p>
      </header>

      <main className="container mx-auto px-4 max-w-6xl">
        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-200 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {analysis?.status === 'COMPLETED' ? (
          <div className="space-y-8">
            <DiagramView data={analysis.diagram!} />
            <RoastCard roast={analysis.roast!} tips={analysis.tips!} />
          </div>
        ) : analysis ? (
          <LoadingRoast message={analysis.message} status={analysis.status} />
        ) : (
          <RepoInput onSubmit={handleSubmit} />
        )}
      </main>
    </div>
  );
}

export default App;
```

### Step 6: Create Components

**src/components/RepoInput.tsx:**
```typescript
interface RepoInputProps {
  onSubmit: (url: string) => void;
}

export default function RepoInput({ onSubmit }: RepoInputProps) {
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) onSubmit(url.trim());
  };

  return (
    <div className="max-w-xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="url"
          placeholder="https://github.com/owner/repo"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <button
          type="submit"
          className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors"
        >
          🔥 Roast My Code!
        </button>
      </form>
    </div>
  );
}
```

**src/components/LoadingRoast.tsx:**
```typescript
interface LoadingRoastProps {
  message: string;
  status: string;
}

export default function LoadingRoast({ message, status }: LoadingRoastProps) {
  const roastMessages = [
    "Counting your lines of code...",
    "Judging your variable names...",
    "Cringing at your comments...",
    "Preparing the roast...",
  ];

  return (
    <div className="text-center py-12">
      <div className="animate-spin text-6xl mb-6">🔥</div>
      <p className="text-xl text-white">{message}</p>
      <p className="text-gray-400 mt-2">{roastMessages[Math.floor(Date.now() / 2000) % roastMessages.length]}</p>
      <p className="text-sm text-purple-400 mt-4">Status: {status}</p>
    </div>
  );
}
```

**src/components/DiagramView.tsx:**
```typescript
import ReactFlow, { Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import type { DiagramData } from '../types';

interface DiagramViewProps {
  data: DiagramData;
}

export default function DiagramView({ data }: DiagramViewProps) {
  const nodes: Node[] = data.components.map((comp, i) => ({
    id: comp.name,
    type: 'default',
    position: { x: (i % 3) * 300, y: Math.floor(i / 3) * 200 + 100 },
    data: { label: comp.name },
    style: {
      background: '#1f2937',
      color: '#fff',
      border: '1px solid #7c3aed',
      borderRadius: '8px',
      padding: '10px',
      width: 200,
    }
  }));

  const edges: Edge[] = data.connections.map((conn, i) => ({
    id: `e${i}`,
    source: conn.from,
    target: conn.to,
    animated: true,
    label: conn.type,
    labelStyle: { fill: '#fff' },
    style: { stroke: '#7c3aed', strokeWidth: 2 }
  }));

  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <h2 className="text-2xl font-bold text-white mb-4">Architecture Diagram</h2>
      <div className="h-[400px] bg-gray-900 rounded-lg">
        <ReactFlow nodes={nodes} edges={edges} fitView />
      </div>
    </div>
  );
}
```

**src/components/RoastCard.tsx:**
```typescript
interface RoastCardProps {
  roast: string;
  tips: string[];
}

export default function RoastCard({ roast, tips }: RoastCardProps) {
  return (
    <div className="bg-gradient-to-br from-purple-900 to-gray-900 rounded-xl p-6 border border-purple-500">
      <h2 className="text-2xl font-bold text-white mb-4">🎭 The Roast</h2>
      <p className="text-lg text-gray-200 mb-6">{roast}</p>

      <h3 className="text-xl font-semibold text-white mb-3">💡 Tips to Improve</h3>
      <ul className="space-y-2">
        {tips.map((tip, i) => (
          <li key={i} className="flex items-start gap-2 text-gray-300">
            <span className="text-green-400">✓</span>
            {tip}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

### Step 7: Update Styles

**src/index.css:**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
}
```

Install Tailwind:
```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

**tailwind.config.js:**
```javascript
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

Run frontend:
```bash
npm run dev
```

---

## Part 5: Test It Out

1. Start infrastructure: `docker-compose up -d`
2. Start backend API: `cd backend-api && ./mvnw spring-boot:run`
3. Start worker: `cd backend-worker && ./mvnw spring-boot:run`
4. Start frontend: `cd frontend && npm run dev`
5. Open http://localhost:3000
6. Enter a GitHub URL like: `https://github.com/your-username/your-repo`

---

## What's Next?

### Add Real AI Integration

**In AIAnalysisService.java, replace getMockResult with:**

```java
@Service
@RequiredArgsConstructor
public class AIAnalysisService {

    private final RestTemplate restTemplate = new RestTemplate();
    private final String OPENAI_API = "https://api.openai.com/v1/chat/completions";

    public AnalysisResult analyzeRepo(RepoStructure structure) {
        String apiKey = System.getenv("OPENAI_API_KEY");
        String prompt = buildPrompt(structure);

        // Make request to OpenAI
        OpenAIRequest request = OpenAIRequest.builder()
                .model("gpt-4")
                .messages(List.of(
                        new Message("system", "You are a code reviewer with a wicked sense of humor..."),
                        new Message("user", prompt)
                ))
                .temperature(0.8)
                .build();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);

        HttpEntity<OpenAIRequest> entity = new HttpEntity<>(request, headers);

        ResponseEntity<OpenAIResponse> response = restTemplate.exchange(
                OPENAI_API,
                HttpMethod.POST,
                entity,
                OpenAIResponse.class
        );

        String content = response.getBody().choices.get(0).message.content;
        return parseResult(content);
    }
}
```

Set environment variables:
```bash
export OPENAI_API_KEY=your_key_here
export GITHUB_TOKEN=your_token_here
```

---

## Troubleshooting

**Kafka connection fails:**
- Ensure docker-compose is running: `docker-compose ps`
- Check Kafka is ready: `docker-compose logs kafka`

**Redis connection fails:**
- Verify Redis is running: `docker-compose logs redis`

**GitHub API rate limited:**
- Create a GitHub token at https://github.com/settings/tokens
- Set GITHUB_TOKEN environment variable

**Build fails:**
- Java 17+ required
- Maven 3.6+ required
- Node 16+ required

Good luck building RepoRoast! 🍖🔥
