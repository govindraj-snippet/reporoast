# RepoRoast - Implementation Roadmap

## 🎯 Project Overview

RepoRoast is a distributed web application that:
- Accepts public GitHub repository URLs
- Generates visual architecture diagrams using AI
- Provides witty code critiques ("roasts")
- Uses async processing with Kafka for scalability
- Caches results with Redis for performance

---

## 🏗️ Architecture Overview

```
┌─────────────────┐      ┌──────────────────┐      ┌─────────────────┐
│   React Frontend │ ───> │  Spring Boot API  │ ───> │     Kafka       │
│   (User Input)   │      │  (REST Endpoint)   │      │  (Message Queue)│
└─────────────────┘      └──────────────────┘      └────────┬────────┘
                                                                │
                                                                ▼
                                                      ┌──────────────────┐
                                                      │  Worker Service   │
                                                      │  (Background Job) │
                                                      └────────┬─────────┘
                                                               │
                                    ┌──────────────────────────┼──────────────────────────┐
                                    ▼                          ▼                          ▼
                          ┌──────────────┐          ┌──────────────┐          ┌──────────────┐
                          │  GitHub API  │          │  AI Service  │          │    Redis     │
                          │  (Fetch Code)│          │  (Analysis)  │          │   (Cache)    │
                          └──────────────┘          └──────────────┘          └──────────────┘
```

---

## 🛠️ Technology Stack

### Frontend
- **React 18+** - UI framework
- **TypeScript** - Type safety
- **React Flow / Cytoscape.js** - Diagram visualization
- **TailwindCSS** - Styling
- **Vite** - Build tool

### Backend (API)
- **Spring Boot 3.x** - Main framework
- **Spring Web** - REST API
- **Spring Kafka** - Message producer
- **Redis** - Cache client (Lettuce/Jedis)

### Backend (Worker)
- **Spring Boot 3.x** - Worker service
- **Spring Kafka** - Message consumer
- **Octokit/Kohsuke GitHub API** - GitHub integration
- **LangChain4j / Spring AI** - AI integration
- **Jackson** - JSON processing

### Infrastructure
- **Apache Kafka** - Message broker
- **Redis** - Caching layer
- **GitHub REST API** - Source code fetching

---

## 📋 Implementation Phases

### Phase 1: Foundation Setup (Week 1-2)
### Phase 2: Backend API Core (Week 2-3)
### Phase 3: Kafka Integration (Week 3-4)
### Phase 4: Worker Service & AI (Week 4-5)
### Phase 5: Frontend Development (Week 5-6)
### Phase 6: Integration & Polish (Week 6-7)

---

## 🚀 Detailed Implementation Steps

## PHASE 1: Foundation Setup

### 1.1 Project Structure Setup
```bash
repo-roast/
├── frontend/                 # React application
├── backend-api/              # Spring Boot REST API
├── backend-worker/           # Spring Boot Kafka Worker
├── docker/                   # Docker compose files
├── infrastructure/           # Kafka/Redis configs
└── docs/                     # Documentation
```

### 1.2 Infrastructure Setup (Docker Compose)

Create `docker/docker-compose.yml`:
```yaml
version: '3.8'
services:
  zookeeper:
    image: confluentinc/cp-zookeeper:7.4.0
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181
      ZOOKEEPER_TICK_TIME: 2000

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
    command: redis-server --appendonly yes
```

### 1.3 Initialize Projects

**Backend API (Spring Initializr):**
- Dependencies: Spring Web, Spring Kafka, Spring Data Redis, Lombok, Validation
- Config: application.yml for Kafka/Redis connections

**Backend Worker (Spring Initializr):**
- Dependencies: Spring Kafka, GitHub API Client, LangChain4j, Lombok

**Frontend (Vite):**
- `npm create vite@latest frontend -- --template react-ts`

---

## PHASE 2: Backend API Core

### 2.1 Create Domain Models

**RepoRequest.java:**
```java
@Data
public class RepoRequest {
    @NotBlank
    private String repoUrl;
    
    @JsonIgnore
    private String owner;  // extracted from URL
    @JsonIgnore
    private String repoName; // extracted from URL
}
```

**RepoAnalysisResponse.java:**
```java
@Data
@Builder
public class RepoAnalysisResponse {
    private String requestId;
    private String repoUrl;
    private AnalysisStatus status; // PENDING, PROCESSING, COMPLETED, FAILED
    private String message;
    private DiagramData diagram;
    private String roast;
    private List<String> tips;
    private LocalDateTime completedAt;
}
```

### 2.2 Create REST Controller

**RepoAnalysisController.java:**
```java
@RestController
@RequestMapping("/api/repo")
@RequiredArgsConstructor
public class RepoAnalysisController {
    
    private final RepoAnalysisService analysisService;
    
    @PostMapping("/analyze")
    public ResponseEntity<RepoAnalysisResponse> analyze(@Valid @RequestBody RepoRequest request) {
        return ResponseEntity.ok(analysisService.submitAnalysis(request));
    }
    
    @GetMapping("/status/{requestId}")
    public ResponseEntity<RepoAnalysisResponse> getStatus(@PathVariable String requestId) {
        return ResponseEntity.ok(analysisService.getStatus(requestId));
    }
}
```

### 2.3 Create Service Layer

**RepoAnalysisService.java:**
```java
@Service
@RequiredArgsConstructor
public class RepoAnalysisService {
    
    private final KafkaTemplate<String, RepoAnalysisRequest> kafkaTemplate;
    private final RedisTemplate<String, RepoAnalysisResponse> redisTemplate;
    
    public RepoAnalysisResponse submitAnalysis(RepoRequest request) {
        String requestId = UUID.randomUUID().toString();
        
        // Check cache first
        String cacheKey = getCacheKey(request.getRepoUrl());
        RepoAnalysisResponse cached = redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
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
        redisTemplate.opsForValue().set(requestId, response, 1, TimeUnit.HOURS);
        
        // Send to Kafka
        RepoAnalysisRequest analysisRequest = RepoAnalysisRequest.builder()
            .requestId(requestId)
            .repoUrl(request.getRepoUrl())
            .build();
        kafkaTemplate.send("repo-analysis", analysisRequest);
        
        return response;
    }
    
    public RepoAnalysisResponse getStatus(String requestId) {
        return redisTemplate.opsForValue().get(requestId);
    }
    
    public void updateResult(RepoAnalysisResponse response) {
        String requestId = response.getRequestId();
        String cacheKey = getCacheKey(response.getRepoUrl());
        
        redisTemplate.opsForValue().set(requestId, response, 24, TimeUnit.HOURS);
        redisTemplate.opsForValue().set(cacheKey, response, 24, TimeUnit.HOURS);
    }
    
    private String getCacheKey(String repoUrl) {
        return "repo:" + DigestUtils.md5Hex(repoUrl);
    }
}
```

---

## PHASE 3: Kafka Integration

### 3.1 Configure Kafka in application.yml

**backend-api/src/main/resources/application.yml:**
```yaml
spring:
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

**backend-worker/src/main/resources/application.yml:**
```yaml
spring:
  kafka:
    bootstrap-servers: localhost:9092
    consumer:
      group-id: repo-analysis-workers
      key-deserializer: org.apache.kafka.common.serialization.StringDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.JsonDeserializer
      properties:
        spring.json.trusted.packages: "*"
```

### 3.2 Create Kafka Topics

Create `KafkaConfig.java` in backend-api:
```java
@Configuration
public class KafkaConfig {
    
    @Bean
    public NewTopic repoAnalysisTopic() {
        return TopicBuilder.name("repo-analysis")
            .partitions(3)
            .replicas(1)
            .build();
    }
}
```

### 3.3 Create Kafka Consumer (Worker)

**RepoAnalysisConsumer.java:**
```java
@Service
@Slf4j
@RequiredArgsConstructor
public class RepoAnalysisConsumer {
    
    private final GitHubService githubService;
    private final AIAnalysisService aiService;
    private final ResultPublisher resultPublisher;
    
    @KafkaListener(topics = "repo-analysis", groupId = "repo-analysis-workers")
    public void handleAnalysis(RepoAnalysisRequest request) {
        try {
            log.info("Processing analysis request: {}", request.getRequestId());
            
            // Update status to PROCESSING
            resultPublisher.updateStatus(request.getRequestId(), AnalysisStatus.PROCESSING);
            
            // Fetch repository structure
            RepoStructure structure = githubService.fetchRepoStructure(request.getRepoUrl());
            
            // Analyze with AI
            AnalysisResult result = aiService.analyzeRepo(structure);
            
            // Build and publish response
            RepoAnalysisResponse response = buildResponse(request, result);
            resultPublisher.publishResult(response);
            
        } catch (Exception e) {
            log.error("Analysis failed for request: {}", request.getRequestId(), e);
            resultPublisher.updateStatus(request.getRequestId(), AnalysisStatus.FAILED, e.getMessage());
        }
    }
}
```

---

## PHASE 4: Worker Service & AI Integration

### 4.1 GitHub Service

**GitHubService.java:**
```java
@Service
@Slf4j
public class GitHubService {
    
    private final GitHub github = new GitHubBuilder();
    
    public RepoStructure fetchRepoStructure(String repoUrl) throws IOException {
        // Parse URL: https://github.com/owner/repo
        String[] parts = repoUrl.split("github.com/")[1].split("/");
        String owner = parts[0];
        String repoName = parts[1];
        
        GHRepository repository = github.getRepository(owner + "/" + repoName);
        
        return RepoStructure.builder()
            .owner(owner)
            .repoName(repoName)
            .description(repository.getDescription())
            .language(repository.getPrimaryLanguage())
            .files(fetchFileTree(repository))
            .build();
    }
    
    private List<RepoFile> fetchFileTree(GHRepository repository) throws IOException {
        List<RepoFile> files = new ArrayList<>();
        // Recursively fetch file structure
        // Implementation uses GitHub's Trees API
        return files;
    }
}
```

### 4.2 AI Analysis Service

**AIAnalysisService.java:**
```java
@Service
@Slf4j
public class AIAnalysisService {
    
    private final ChatLanguageModel chatModel;
    
    public AnalysisResult analyzeRepo(RepoStructure structure) {
        String prompt = buildAnalysisPrompt(structure);
        
        String response = chatModel.generate(prompt);
        
        // Parse AI response into structured format
        return parseAnalysisResult(response);
    }
    
    private String buildAnalysisPrompt(RepoStructure structure) {
        return String.format("""
            You are a code reviewer with a wicked sense of humor. Analyze this repository:
            
            Repository: %s/%s
            Language: %s
            Description: %s
            
            File Structure:
            %s
            
            Provide:
            1. A brutal but funny roast of the code structure
            2. Identify the main architectural components (Controllers, Services, etc.)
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
            """,
            structure.getOwner(), structure.getRepoName(),
            structure.getLanguage(),
            structure.getDescription(),
            formatFileStructure(structure.getFiles())
        );
    }
}
```

### 4.3 Configure AI Model

**AIConfig.java:**
```java
@Configuration
public class AIConfig {
    
    @Bean
    public ChatLanguageModel chatLanguageModel() {
        return OpenAiChatModel.builder()
            .apiKey(System.getenv("OPENAI_API_KEY"))
            .modelName("gpt-4")
            .temperature(0.8)
            .build();
    }
}
```

---

## PHASE 5: Frontend Development

### 5.1 Project Structure
```
frontend/
├── src/
│   ├── components/
│   │   ├── RepoInput.tsx
│   │   ├── LoadingRoast.tsx
│   │   ├── DiagramView.tsx
│   │   └── RoastCard.tsx
│   ├── services/
│   │   └── api.ts
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   └── main.tsx
```

### 5.2 API Service

**services/api.ts:**
```typescript
const API_BASE = 'http://localhost:8080/api';

export interface RepoRequest {
  repoUrl: string;
}

export interface AnalysisResponse {
  requestId: string;
  repoUrl: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  message: string;
  diagram?: DiagramData;
  roast?: string;
  tips?: string[];
  completedAt?: string;
}

export async function submitAnalysis(repoUrl: string): Promise<AnalysisResponse> {
  const response = await fetch(`${API_BASE}/repo/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repoUrl })
  });
  return response.json();
}

export async function pollStatus(requestId: string): Promise<AnalysisResponse> {
  const response = await fetch(`${API_BASE}/repo/status/${requestId}`);
  return response.json();
}
```

### 5.3 Main Components

**App.tsx:**
```typescript
function App() {
  const [requestId, setRequestId] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  
  useEffect(() => {
    if (!requestId || analysis?.status === 'COMPLETED') return;
    
    const interval = setInterval(async () => {
      const status = await pollStatus(requestId);
      setAnalysis(status);
    }, 2000);
    
    return () => clearInterval(interval);
  }, [requestId, analysis]);
  
  const handleSubmit = async (repoUrl: string) => {
    const response = await submitAnalysis(repoUrl);
    setRequestId(response.requestId);
    setAnalysis(response);
  };
  
  return (
    <div className="min-h-screen bg-gray-900">
      <header className="p-6">
        <h1 className="text-4xl font-bold text-white">🔥 RepoRoast</h1>
        <p className="text-gray-400">Get your code roasted by AI</p>
      </header>
      
      <main className="container mx-auto px-4">
        {analysis?.status === 'COMPLETED' ? (
          <>
            <DiagramView data={analysis.diagram!} />
            <RoastCard roast={analysis.roast!} tips={analysis.tips!} />
          </>
        ) : analysis ? (
          <LoadingRoast message={analysis.message} />
        ) : (
          <RepoInput onSubmit={handleSubmit} />
        )}
      </main>
    </div>
  );
}
```

### 5.4 Diagram Visualization

**DiagramView.tsx (using React Flow):**
```typescript
import ReactFlow, { Node, Edge } from 'reactflow';

interface DiagramViewProps {
  data: DiagramData;
}

export function DiagramView({ data }: DiagramViewProps) {
  const nodes: Node[] = data.components.map((comp, i) => ({
    id: comp.name,
    type: 'default',
    position: { x: (i % 3) * 250, y: Math.floor(i / 3) * 150 },
    data: { label: comp.name }
  }));
  
  const edges: Edge[] = data.connections.map((conn, i) => ({
    id: `e${i}`,
    source: conn.from,
    target: conn.to,
    animated: true,
    label: conn.type
  }));
  
  return (
    <div className="h-[600px] bg-gray-800 rounded-lg">
      <ReactFlow nodes={nodes} edges={edges} fitView />
    </div>
  );
}
```

---

## PHASE 6: Integration & Polish

### 6.1 Error Handling
- Implement circuit breakers for external API calls
- Add retry logic for Kafka failures
- Handle GitHub rate limiting

### 6.2 Security
- Input validation for GitHub URLs
- API key management for AI services
- Rate limiting per IP

### 6.3 Performance
- Implement connection pooling for Redis
- Optimize Kafka consumer batch sizes
- Add CDN for static frontend assets

### 6.4 Monitoring
- Add Prometheus metrics
- Implement health check endpoints
- Set up logging (ELK/Loki)

### 6.5 Deployment
```yaml
# docker-compose.prod.yml
services:
  backend-api:
    image: reporoast/api:latest
    ports: ["8080:8080"]
    depends_on: [kafka, redis]
  
  backend-worker:
    image: reporoast/worker:latest
    depends_on: [kafka]
    deploy:
      replicas: 3
  
  frontend:
    image: reporoast/frontend:latest
    ports: ["80:80"]
```

---

## 📊 Implementation Checklist

### Week 1-2: Foundation
- [ ] Set up project structure
- [ ] Configure Docker Compose with Kafka & Redis
- [ ] Initialize Spring Boot projects
- [ ] Initialize React + TypeScript project
- [ ] Set up local development environment

### Week 2-3: API Core
- [ ] Create domain models
- [ ] Implement REST controllers
- [ ] Set up Redis caching layer
- [ ] Implement request validation
- [ ] Write unit tests for API layer

### Week 3-4: Kafka Integration
- [ ] Configure Kafka producer in API
- [ ] Configure Kafka consumer in Worker
- [ ] Create Kafka topics
- [ ] Implement message serialization
- [ ] Test message flow end-to-end

### Week 4-5: Worker & AI
- [ ] Implement GitHub API client
- [ ] Set up AI service (LangChain4j)
- [ ] Create analysis prompts
- [ ] Implement result publisher
- [ ] Handle errors and retries

### Week 5-6: Frontend
- [ ] Build input form component
- [ ] Implement status polling
- [ ] Create diagram visualization
- [ ] Design roast display UI
- [ ] Add loading states

### Week 6-7: Integration & Polish
- [ ] End-to-end testing
- [ ] Performance optimization
- [ ] Security hardening
- [ ] Documentation
- [ ] Deployment setup

---

## 🔑 Environment Variables

```bash
# Backend API
KAFKA_BOOTSTRAP_SERVERS=localhost:9092
REDIS_HOST=localhost
REDIS_PORT=6379

# Backend Worker
OPENAI_API_KEY=your_api_key_here
GITHUB_TOKEN=your_github_token

# Frontend
VITE_API_URL=http://localhost:8080/api
```

---

## 🎯 Success Criteria

1. **Functional**
   - User can submit GitHub URL
   - System processes request asynchronously
   - User receives visual diagram + roast
   - Cached results returned instantly

2. **Performance**
   - Initial response < 500ms
   - Processing completes in < 60 seconds
   - Cache hits return < 100ms
   - Can handle 100 concurrent requests

3. **Quality**
   - AI provides meaningful roasts
   - Diagram accurately represents structure
   - Tips are actionable
   - Error messages are user-friendly

---

## 📝 Next Steps

1. Clone this repository structure
2. Run `docker-compose up -d` to start infrastructure
3. Start with Backend API implementation
4. Build Worker service once API is stable
5. Develop Frontend while testing against real backend
6. Integrate and test end-to-end

Good luck building RepoRoast! 🍖🔥
