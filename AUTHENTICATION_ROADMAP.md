# RepoRadar - Authentication & User Features Roadmap

## 🎯 Overview

This roadmap outlines the implementation of JWT-based authentication and user management features for RepoRadar, enabling users to:
- Register and login with secure authentication
- Save repositories to their personal dashboard
- View repository structures and analysis history
- Manage their profile and preferences

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Authentication Flow                          │
└─────────────────────────────────────────────────────────────────────┘

┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│   React      │      │  Spring Boot │      │  PostgreSQL  │
│   Frontend   │─────▶│     API      │─────▶│   Database   │
└──────────────┘      └──────────────┘      └──────────────┘
       │                      │                     
       │                      │                     
       ▼                      ▼                     
┌──────────────┐      ┌──────────────┐              
│  localStorage│      │     Redis    │              
│   (JWT)      │      │   (Sessions) │              
└──────────────┘      └──────────────┘              
```

---

## 📋 Implementation Phases

### Phase 1: Database Setup & Schema (Week 1)
### Phase 2: Backend Authentication (Week 1-2)
### Phase 3: User Management APIs (Week 2)
### Phase 4: Repository Storage & Retrieval (Week 2-3)
### Phase 5: Frontend Authentication UI (Week 3)
### Phase 6: User Dashboard & Features (Week 3-4)
### Phase 7: Security & Performance (Week 4)

---

## 🗄️ Phase 1: Database Setup & Schema

### 1.1 Choose Database

**Recommended: PostgreSQL** (already running on port 5433)

Advantages:
- Better for complex queries and relationships
- Excellent JSON support for flexible data
- Stronger data integrity
- Better for scaling

### 1.2 Database Schema Design

```sql
-- Users Table
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(100),
    avatar_url VARCHAR(500),
    bio TEXT,
    github_username VARCHAR(100),
    is_verified BOOLEAN DEFAULT FALSE,
    role VARCHAR(20) DEFAULT 'USER', -- USER, ADMIN
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_username (username)
);

-- Saved Repositories Table
CREATE TABLE saved_repositories (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    repo_url VARCHAR(500) NOT NULL,
    repo_name VARCHAR(255) NOT NULL,
    repo_owner VARCHAR(100) NOT NULL,
    description TEXT,
    primary_language VARCHAR(50),
    stars_count INT DEFAULT 0,
    forks_count INT DEFAULT 0,
    is_public BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_analyzed_at TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_repo_owner_name (repo_owner, repo_name),
    UNIQUE (user_id, repo_url)
);

-- Repository Analysis History
CREATE TABLE repository_analysis (
    id BIGSERIAL PRIMARY KEY,
    saved_repo_id BIGINT REFERENCES saved_repositories(id) ON DELETE CASCADE,
    request_id VARCHAR(100) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING', -- PENDING, PROCESSING, COMPLETED, FAILED
    diagram_data JSONB,
    roast_text TEXT,
    tips JSONB,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    INDEX idx_request_id (request_id),
    INDEX idx_saved_repo_id (saved_repo_id),
    INDEX idx_status (status)
);

-- Refresh Tokens Table
CREATE TABLE refresh_tokens (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMP,
    is_revoked BOOLEAN DEFAULT FALSE,
    INDEX idx_user_id (user_id),
    INDEX idx_token (token)
);

-- User Preferences Table
CREATE TABLE user_preferences (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    theme VARCHAR(20) DEFAULT 'DARK', -- LIGHT, DARK, SYSTEM
    notification_enabled BOOLEAN DEFAULT TRUE,
    email_notifications BOOLEAN DEFAULT TRUE,
    analysis_alerts BOOLEAN DEFAULT TRUE,
    preferred_language VARCHAR(10) DEFAULT 'en',
    INDEX idx_user_id (user_id)
);

-- Password Reset Tokens
CREATE TABLE password_reset_tokens (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_token (token)
);
```

### 1.3 Migration Strategy

Use **Flyway** for database migrations:

```bash
# Add to backend-api/pom.xml
<dependency>
    <groupId>org.flywaydb</groupId>
    <artifactId>flyway-core</artifactId>
</dependency>
```

Migration files structure:
```
backend-api/src/main/resources/db/migration/
├── V1__Create_Users_Table.sql
├── V2__Create_Saved_Repositories_Table.sql
├── V3__Create_Repository_Analysis_Table.sql
├── V4__Create_Refresh_Tokens_Table.sql
├── V5__Create_User_Preferences_Table.sql
└── V6__Create_Password_Reset_Tokens_Table.sql
```

---

## 🔐 Phase 2: Backend Authentication

### 2.1 Dependencies to Add

```xml
<!-- Spring Security -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>

<!-- JWT -->
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.12.3</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.12.3</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-jackson</artifactId>
    <version>0.12.3</version>
</dependency>

<!-- PostgreSQL Driver -->
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
</dependency>

<!-- JPA -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>

<!-- Validation -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
</dependency>
```

### 2.2 Configuration (application.yml)

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5433/reporadar
    username: reporadar
    password: ${DB_PASSWORD:changeme}
    driver-class-name: org.postgresql.Driver
  
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
        format_sql: true
  
  flyway:
    enabled: true
    baseline-on-migrate: true

jwt:
  secret: ${JWT_SECRET:your-super-secret-key-change-this-in-production}
  access-token-expiration: 900000    # 15 minutes
  refresh-token-expiration: 604800000 # 7 days
```

### 2.3 Security Configuration

**SecurityConfig.java:**
```java
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {
    
    private final JwtAuthenticationFilter jwtAuthFilter;
    private final AuthenticationProvider authenticationProvider;
    
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/public/**").permitAll()
                .requestMatchers("/api/repo/analyze").permitAll() // Keep existing public endpoint
                .anyRequest().authenticated()
            )
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .authenticationProvider(authenticationProvider)
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
    
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:5173", "http://localhost:3000"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
```

### 2.4 JWT Service

**JwtService.java:**
```java
@Service
public class JwtService {
    
    @Value("${jwt.secret}")
    private String secret;
    
    @Value("${jwt.access-token-expiration}")
    private long accessTokenExpiration;
    
    @Value("${jwt.refresh-token-expiration}")
    private long refreshTokenExpiration;
    
    public String generateAccessToken(User user) {
        return buildToken(user, accessTokenExpiration);
    }
    
    public String generateRefreshToken(User user) {
        return buildToken(user, refreshTokenExpiration);
    }
    
    private String buildToken(User user, long expiration) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expiration);
        
        return Jwts.builder()
            .subject(user.getEmail())
            .issuedAt(now)
            .expiration(expiryDate)
            .claims(Map.of(
                "userId", user.getId(),
                "username", user.getUsername(),
                "role", user.getRole()
            ))
            .signWith(getSignInKey())
            .compact();
    }
    
    public boolean isTokenValid(String token, UserDetails userDetails) {
        try {
            String username = extractUsername(token);
            return username.equals(userDetails.getUsername()) && !isTokenExpired(token);
        } catch (Exception e) {
            return false;
        }
    }
    
    public String extractUsername(String token) {
        return extractClaims(token).getSubject();
    }
    
    public Long extractUserId(String token) {
        Claims claims = extractClaims(token);
        return claims.get("userId", Long.class);
    }
    
    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }
    
    private Date extractExpiration(String token) {
        return extractClaims(token).getExpiration();
    }
    
    private Claims extractClaims(String token) {
        return Jwts.parser()
            .verifyWith(getSignInKey())
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }
    
    private SecretKey getSignInKey() {
        byte[] keyBytes = Decoders.BASE64.decode(secret);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
```

### 2.5 Authentication Controller

**AuthController.java:**
```java
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Authentication APIs")
public class AuthController {
    
    private final AuthenticationService authService;
    
    @PostMapping("/register")
    @Operation(summary = "Register a new user")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }
    
    @PostMapping("/login")
    @Operation(summary = "Login user")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }
    
    @PostMapping("/refresh")
    @Operation(summary = "Refresh access token")
    public ResponseEntity<AuthResponse> refresh(@Valid @RequestBody RefreshTokenRequest request) {
        return ResponseEntity.ok(authService.refreshToken(request));
    }
    
    @PostMapping("/logout")
    @Operation(summary = "Logout user")
    public ResponseEntity<Void> logout(@RequestHeader("Authorization") String authHeader) {
        authService.logout(authHeader);
        return ResponseEntity.ok().build();
    }
    
    @PostMapping("/forgot-password")
    @Operation(summary = "Request password reset")
    public ResponseEntity<Void> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.forgotPassword(request);
        return ResponseEntity.ok().build();
    }
    
    @PostMapping("/reset-password")
    @Operation(summary = "Reset password with token")
    public ResponseEntity<Void> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok().build();
    }
}
```

---

## 👤 Phase 3: User Management APIs

### 3.1 User Service

**UserService.java:**
```java
@Service
@RequiredArgsConstructor
public class UserService {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserMapper userMapper;
    
    public UserProfileDto getUserProfile(Long userId) {
        User user = findById(userId);
        return userMapper.toProfileDto(user);
    }
    
    public UserProfileDto updateProfile(Long userId, UpdateProfileRequest request) {
        User user = findById(userId);
        userMapper.updateFromDto(request, user);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
        return userMapper.toProfileDto(user);
    }
    
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = findById(userId);
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new InvalidCredentialsException("Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }
    
    public UserPreferencesDto getPreferences(Long userId) {
        User user = findById(userId);
        return userMapper.toPreferencesDto(user);
    }
    
    public void updatePreferences(Long userId, UpdatePreferencesRequest request) {
        User user = findById(userId);
        userMapper.updatePreferences(request, user);
        userRepository.save(user);
    }
    
    private User findById(Long userId) {
        return userRepository.findById(userId)
            .orElseThrow(() -> new UserNotFoundException("User not found"));
    }
}
```

### 3.2 User Controller

**UserController.java:**
```java
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "User Management", description = "User profile and preferences APIs")
public class UserController {
    
    private final UserService userService;
    private final UserRepository userRepository;
    
    @GetMapping("/me")
    @Operation(summary = "Get current user profile")
    public ResponseEntity<UserProfileDto> getCurrentUser(@AuthenticationPrincipal UserDetails userDetails) {
        Long userId = JwtUtils.extractUserIdFromPrincipal(userDetails);
        return ResponseEntity.ok(userService.getUserProfile(userId));
    }
    
    @PutMapping("/me")
    @Operation(summary = "Update current user profile")
    public ResponseEntity<UserProfileDto> updateProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody UpdateProfileRequest request) {
        Long userId = JwtUtils.extractUserIdFromPrincipal(userDetails);
        return ResponseEntity.ok(userService.updateProfile(userId, request));
    }
    
    @PostMapping("/me/change-password")
    @Operation(summary = "Change current user password")
    public ResponseEntity<Void> changePassword(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ChangePasswordRequest request) {
        Long userId = JwtUtils.extractUserIdFromPrincipal(userDetails);
        userService.changePassword(userId, request);
        return ResponseEntity.ok().build();
    }
    
    @GetMapping("/me/preferences")
    @Operation(summary = "Get current user preferences")
    public ResponseEntity<UserPreferencesDto> getPreferences(
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = JwtUtils.extractUserIdFromPrincipal(userDetails);
        return ResponseEntity.ok(userService.getPreferences(userId));
    }
    
    @PutMapping("/me/preferences")
    @Operation(summary = "Update current user preferences")
    public ResponseEntity<UserPreferencesDto> updatePreferences(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody UpdatePreferencesRequest request) {
        Long userId = JwtUtils.extractUserIdFromPrincipal(userDetails);
        userService.updatePreferences(userId, request);
        return ResponseEntity.ok(userService.getPreferences(userId));
    }
}
```

---

## 💾 Phase 4: Repository Storage & Retrieval

### 4.1 Saved Repository Service

**SavedRepositoryService.java:**
```java
@Service
@RequiredArgsConstructor
public class SavedRepositoryService {
    
    private final SavedRepositoryRepository savedRepoRepository;
    private final UserRepository userRepository;
    private final GitHubService githubService;
    private final SavedRepositoryMapper mapper;
    
    @Transactional
    public SavedRepositoryDto saveRepository(Long userId, SaveRepositoryRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new UserNotFoundException("User not found"));
        
        // Check if already saved
        savedRepoRepository.findByUserIdAndRepoUrl(userId, request.getRepoUrl())
            .ifPresent(repo -> {
                throw new DuplicateResourceException("Repository already saved");
            });
        
        // Fetch repository info from GitHub
        GitHubRepoInfo repoInfo = githubService.getRepositoryInfo(request.getRepoUrl());
        
        SavedRepository savedRepo = mapper.fromRequest(request);
        savedRepo.setUser(user);
        mapper.updateFromGitHubInfo(repoInfo, savedRepo);
        
        SavedRepository saved = savedRepoRepository.save(savedRepo);
        return mapper.toDto(saved);
    }
    
    public List<SavedRepositoryDto> getUserRepositories(Long userId) {
        List<SavedRepository> repos = savedRepoRepository.findByUserIdOrderByUpdatedAtDesc(userId);
        return repos.stream()
            .map(mapper::toDto)
            .collect(Collectors.toList());
    }
    
    public SavedRepositoryDto getRepository(Long userId, Long repoId) {
        SavedRepository repo = savedRepoRepository.findByIdAndUserId(repoId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Repository not found"));
        return mapper.toDto(repo);
    }
    
    @Transactional
    public SavedRepositoryDto updateRepository(Long userId, Long repoId, UpdateRepositoryRequest request) {
        SavedRepository repo = savedRepoRepository.findByIdAndUserId(repoId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Repository not found"));
        
        mapper.updateFromRequest(request, repo);
        repo.setUpdatedAt(LocalDateTime.now());
        
        SavedRepository updated = savedRepoRepository.save(repo);
        return mapper.toDto(updated);
    }
    
    @Transactional
    public void deleteRepository(Long userId, Long repoId) {
        SavedRepository repo = savedRepoRepository.findByIdAndUserId(repoId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Repository not found"));
        
        savedRepoRepository.delete(repo);
    }
    
    public RepositoryAnalysisHistoryDto getAnalysisHistory(Long userId, Long repoId) {
        SavedRepository repo = savedRepoRepository.findByIdAndUserId(repoId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Repository not found"));
        
        List<RepositoryAnalysis> analyses = repositoryAnalysisRepository
            .findBySavedRepoIdOrderByCreatedAtDesc(repo.getId());
        
        return mapper.toAnalysisHistoryDto(repo, analyses);
    }
}
```

### 4.2 Repository Controller

**SavedRepositoryController.java:**
```java
@RestController
@RequestMapping("/api/repositories")
@RequiredArgsConstructor
@Tag(name = "Saved Repositories", description = "User saved repository management APIs")
public class SavedRepositoryController {
    
    private final SavedRepositoryService savedRepoService;
    
    @PostMapping
    @Operation(summary = "Save a repository to user's collection")
    public ResponseEntity<SavedRepositoryDto> saveRepository(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody SaveRepositoryRequest request) {
        Long userId = JwtUtils.extractUserIdFromPrincipal(userDetails);
        return ResponseEntity.ok(savedRepoService.saveRepository(userId, request));
    }
    
    @GetMapping
    @Operation(summary = "Get all saved repositories for current user")
    public ResponseEntity<List<SavedRepositoryDto>> getUserRepositories(
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = JwtUtils.extractUserIdFromPrincipal(userDetails);
        return ResponseEntity.ok(savedRepoService.getUserRepositories(userId));
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Get a specific saved repository")
    public ResponseEntity<SavedRepositoryDto> getRepository(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        Long userId = JwtUtils.extractUserIdFromPrincipal(userDetails);
        return ResponseEntity.ok(savedRepoService.getRepository(userId, id));
    }
    
    @PutMapping("/{id}")
    @Operation(summary = "Update a saved repository")
    public ResponseEntity<SavedRepositoryDto> updateRepository(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody UpdateRepositoryRequest request) {
        Long userId = JwtUtils.extractUserIdFromPrincipal(userDetails);
        return ResponseEntity.ok(savedRepoService.updateRepository(userId, id, request));
    }
    
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a saved repository")
    public ResponseEntity<Void> deleteRepository(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        Long userId = JwtUtils.extractUserIdFromPrincipal(userDetails);
        savedRepoService.deleteRepository(userId, id);
        return ResponseEntity.ok().build();
    }
    
    @GetMapping("/{id}/analyses")
    @Operation(summary = "Get analysis history for a repository")
    public ResponseEntity<RepositoryAnalysisHistoryDto> getAnalysisHistory(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        Long userId = JwtUtils.extractUserIdFromPrincipal(userDetails);
        return ResponseEntity.ok(savedRepoService.getAnalysisHistory(userId, id));
    }
}
```

### 4.3 Integration with Existing Analysis

Modify existing `RepoAnalysisService` to save analysis for authenticated users:

```java
@Service
@RequiredArgsConstructor
public class RepoAnalysisService {
    
    private final KafkaTemplate<String, RepoAnalysisRequest> kafkaTemplate;
    private final RedisTemplate<String, RepoAnalysisResponse> redisTemplate;
    private final RepositoryAnalysisService analysisService;
    
    public RepoAnalysisResponse submitAnalysis(RepoRequest request, Long userId) {
        String requestId = UUID.randomUUID().toString();
        
        // Check cache first
        String cacheKey = getCacheKey(request.getRepoUrl());
        RepoAnalysisResponse cached = redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            // Save to user's history if authenticated
            if (userId != null) {
                analysisService.saveAnalysisToHistory(userId, request.getRepoUrl(), requestId, cached);
            }
            return cached;
        }
        
        // Create pending response
        RepoAnalysisResponse response = RepoAnalysisResponse.builder()
            .requestId(requestId)
            .repoUrl(request.getRepoUrl())
            .status(AnalysisStatus.PENDING)
            .message("Your repo is being analyzed...")
            .build();
        
        // Cache pending status
        redisTemplate.opsForValue().set(requestId, response, 1, TimeUnit.HOURS);
        
        // Send to Kafka
        RepoAnalysisRequest analysisRequest = RepoAnalysisRequest.builder()
            .requestId(requestId)
            .repoUrl(request.getRepoUrl())
            .userId(userId)  // Add user ID
            .build();
        kafkaTemplate.send("repo-analysis", analysisRequest);
        
        return response;
    }
}
```

---

## 🎨 Phase 5: Frontend Authentication UI

### 5.1 Frontend Dependencies

```bash
npm install react-router-dom axios react-hook-form @hookform/resolvers zod
npm install @types/react-router-dom --save-dev
```

### 5.2 Auth Context Setup

**contexts/AuthContext.tsx:**
```typescript
interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  refreshTokenFn: () => Promise<void>;
  isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextType>(null);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(
    localStorage.getItem('accessToken')
  );
  const [refreshToken, setRefreshToken] = useState<string | null>(
    localStorage.getItem('refreshToken')
  );

  const login = async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    const { user, accessToken, refreshToken } = response.data;
    
    setUser(user);
    setAccessToken(accessToken);
    setRefreshToken(refreshToken);
    
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(user));
  };

  const register = async (data: RegisterRequest) => {
    const response = await api.post('/auth/register', data);
    const { user, accessToken, refreshToken } = response.data;
    
    setUser(user);
    setAccessToken(accessToken);
    setRefreshToken(refreshToken);
    
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(user));
  };

  const logout = () => {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  };

  const refreshTokenFn = async () => {
    try {
      const response = await api.post('/auth/refresh', { 
        refreshToken: localStorage.getItem('refreshToken') 
      });
      const { accessToken, refreshToken: newRefreshToken } = response.data;
      
      setAccessToken(accessToken);
      setRefreshToken(newRefreshToken);
      
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', newRefreshToken);
    } catch (error) {
      logout();
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        refreshToken,
        login,
        register,
        logout,
        refreshTokenFn,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
```

### 5.3 Protected Route Component

**components/ProtectedRoute.tsx:**
```typescript
export const ProtectedRoute: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
```

### 5.4 Login Page Component

**pages/LoginPage.tsx:**
```typescript
export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data.email, data.password);
      navigate(from, { replace: true });
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="max-w-md w-full bg-gray-800 rounded-lg p-8">
        <h1 className="text-3xl font-bold text-white mb-6">Login to RepoRadar</h1>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Email Input */}
          <div>
            <label className="block text-gray-300 mb-2">Email</label>
            <input
              type="email"
              {...register('email')}
              className="w-full px-4 py-2 bg-gray-700 text-white rounded"
            />
            {errors.email && (
              <p className="text-red-400 mt-1">{errors.email.message}</p>
            )}
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-gray-300 mb-2">Password</label>
            <input
              type="password"
              {...register('password')}
              className="w-full px-4 py-2 bg-gray-700 text-white rounded"
            />
            {errors.password && (
              <p className="text-red-400 mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            Login
          </button>
        </form>

        <p className="text-center text-gray-400 mt-4">
          Don't have an account?{' '}
          <Link to="/register" className="text-blue-400 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};
```

---

## 📊 Phase 6: User Dashboard & Features

### 6.1 User Dashboard Component

**pages/DashboardPage.tsx:**
```typescript
export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [savedRepos, setSavedRepos] = useState<SavedRepository[]>([]);
  const [recentAnalyses, setRecentAnalyses] = useState<RepositoryAnalysis[]>([]);

  useEffect(() => {
    fetchUserRepositories();
    fetchRecentAnalyses();
  }, []);

  const fetchUserRepositories = async () => {
    try {
      const response = await api.get('/repositories');
      setSavedRepos(response.data);
    } catch (error) {
      console.error('Failed to fetch repositories:', error);
    }
  };

  const fetchRecentAnalyses = async () => {
    try {
      const response = await api.get('/analyses/recent');
      setRecentAnalyses(response.data);
    } catch (error) {
      console.error('Failed to fetch analyses:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">
            Welcome back, {user?.username}!
          </h1>
          <p className="text-gray-400 mt-2">
            You have {savedRepos.length} saved repositories
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Saved Repositories"
            value={savedRepos.length}
            icon={<FolderIcon />}
            color="blue"
          />
          <StatCard
            title="Total Analyses"
            value={recentAnalyses.length}
            icon={<ChartIcon />}
            color="green"
          />
          <StatCard
            title="This Week"
            value={recentAnalyses.filter(a => isThisWeek(a.createdAt)).length}
            icon={<CalendarIcon />}
            color="purple"
          />
        </div>

        {/* Saved Repositories */}
        <section className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-white">Saved Repositories</h2>
            <button
              onClick={() => {/* Open add repo modal */}}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Add Repository
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedRepos.map(repo => (
              <RepositoryCard
                key={repo.id}
                repository={repo}
                onView={() => {/* Navigate to repo details */}}
                onAnalyze={() => {/* Trigger analysis */}}
                onDelete={() => {/* Delete repo */}}
              />
            ))}
          </div>
        </section>

        {/* Recent Analyses */}
        <section>
          <h2 className="text-2xl font-bold text-white mb-4">Recent Analyses</h2>
          <AnalysisList analyses={recentAnalyses} />
        </section>
      </main>
    </div>
  );
};
```

### 6.2 Repository Detail Page

**pages/RepositoryDetailPage.tsx:**
```typescript
export const RepositoryDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [repository, setRepository] = useState<SavedRepository | null>(null);
  const [analyses, setAnalyses] = useState<RepositoryAnalysis[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState<RepositoryAnalysis | null>(null);

  useEffect(() => {
    fetchRepositoryDetail();
    fetchAnalysisHistory();
  }, [id]);

  const fetchRepositoryDetail = async () => {
    try {
      const response = await api.get(`/repositories/${id}`);
      setRepository(response.data);
    } catch (error) {
      console.error('Failed to fetch repository:', error);
    }
  };

  const fetchAnalysisHistory = async () => {
    try {
      const response = await api.get(`/repositories/${id}/analyses`);
      setAnalyses(response.data.analyses);
      if (response.data.analyses.length > 0) {
        setSelectedAnalysis(response.data.analyses[0]);
      }
    } catch (error) {
      console.error('Failed to fetch analyses:', error);
    }
  };

  const runNewAnalysis = async () => {
    try {
      const response = await api.post('/repo/analyze', {
        repoUrl: repository?.repoUrl,
      });
      // Poll for completion
      pollAnalysisStatus(response.data.requestId);
    } catch (error) {
      console.error('Failed to start analysis:', error);
    }
  };

  if (!repository) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-900">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Repository Header */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-white">
                {repository.repoOwner} / {repository.repoName}
              </h1>
              <p className="text-gray-400 mt-2">{repository.description}</p>
              <div className="flex gap-4 mt-4">
                <span className="text-gray-300">
                  ⭐ {repository.starsCount} stars
                </span>
                <span className="text-gray-300">
                  🍴 {repository.forksCount} forks
                </span>
                <span className="text-gray-300">
                  💻 {repository.primaryLanguage}
                </span>
              </div>
            </div>
            <button
              onClick={runNewAnalysis}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Run New Analysis
            </button>
          </div>
        </div>

        {/* Analysis History */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Analysis List Sidebar */}
          <div className="lg:col-span-1">
            <h3 className="text-xl font-bold text-white mb-4">Analysis History</h3>
            <div className="space-y-2">
              {analyses.map(analysis => (
                <button
                  key={analysis.id}
                  onClick={() => setSelectedAnalysis(analysis)}
                  className={`w-full text-left p-3 rounded ${
                    selectedAnalysis?.id === analysis.id
                      ? 'bg-blue-600'
                      : 'bg-gray-800 hover:bg-gray-700'
                  }`}
                >
                  <p className="text-white font-medium">
                    {formatDate(analysis.createdAt)}
                  </p>
                  <p className="text-gray-300 text-sm">
                    Status: {analysis.status}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Analysis Results */}
          <div className="lg:col-span-3">
            {selectedAnalysis ? (
              <div className="bg-gray-800 rounded-lg p-6">
                <DiagramView data={selectedAnalysis.diagramData} />
                <RoastCard roast={selectedAnalysis.roastText} tips={selectedAnalysis.tips} />
              </div>
            ) : (
              <div className="bg-gray-800 rounded-lg p-6 text-center text-gray-400">
                Select an analysis to view results
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
```

---

## 🔒 Phase 7: Security & Performance

### 7.1 Security Enhancements

**Rate Limiting:**
```java
@Configuration
@EnableRateLimiter(rateLimiter = RateLimiter.GUAVA)
public class RateLimitConfig {
    
    @Bean
    public RateLimiterRegistry rateLimiterRegistry() {
        return RateLimiterRegistry.of(
            RateLimiterConfig.custom()
                .limitForPeriod(10)
                .limitRefreshPeriod(Duration.ofMinutes(1))
                .timeoutDuration(Duration.ZERO)
                .build()
        );
    }
}
```

**Password Validation:**
```java
public class PasswordValidator {
    private static final Pattern PASSWORD_PATTERN = Pattern.compile(
        "^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=!])(?=\\S+$).{8,}$"
    );
    
    public static boolean isValid(String password) {
        return PASSWORD_PATTERN.matcher(password).matches();
    }
}
```

**Email Verification:**
```java
@Service
@RequiredArgsConstructor
public class EmailVerificationService {
    
    private final JavaMailSender mailSender;
    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    
    public void sendVerificationEmail(User user) {
        String token = UUID.randomUUID().toString();
        VerificationToken verificationToken = new VerificationToken(user, token);
        tokenRepository.save(verificationToken);
        
        String verificationUrl = "http://localhost:5173/verify-email?token=" + token;
        
        SimpleMailMessage mail = new SimpleMailMessage();
        mail.setTo(user.getEmail());
        mail.setSubject("Verify your RepoRadar account");
        mail.setText("Click the link to verify: " + verificationUrl);
        
        mailSender.send(mail);
    }
}
```

### 7.2 Performance Optimizations

**Caching Strategy:**
```java
@Configuration
@EnableCaching
public class CacheConfig {
    
    @Bean
    public CacheManager cacheManager() {
        return new ConcurrentMapCacheManager(
            "users", "repositories", "analyses"
        );
    }
}

@Service
public class UserService {
    
    @Cacheable(value = "users", key = "#userId")
    public UserProfileDto getUserProfile(Long userId) {
        // ...
    }
    
    @CacheEvict(value = "users", key = "#userId")
    public void updateProfile(Long userId, UpdateProfileRequest request) {
        // ...
    }
}
```

**Database Indexes:**
```sql
-- Add composite indexes for common queries
CREATE INDEX idx_user_repos_updated ON saved_repositories(user_id, updated_at DESC);
CREATE INDEX idx_analysis_repo_status ON repository_analysis(saved_repo_id, status, created_at DESC);
```

---

## 📊 Implementation Checklist

### Week 1: Foundation & Database
- [ ] Set up PostgreSQL database
- [ ] Create Flyway migrations
- [ ] Add Spring Security dependencies
- [ ] Configure JWT properties
- [ ] Create database schema

### Week 1-2: Authentication Backend
- [ ] Implement JwtService
- [ ] Create SecurityConfig
- [ ] Implement UserDetailsService
- [ ] Create AuthenticationController
- [ ] Implement login/register endpoints
- [ ] Add refresh token support

### Week 2: User Management
- [ ] Create User entity and repositories
- [ ] Implement UserService
- [ ] Create UserController
- [ ] Add profile update endpoints
- [ ] Implement password change
- [ ] Add user preferences

### Week 2-3: Repository Features
- [ ] Create SavedRepository entity
- [ ] Implement SavedRepositoryService
- [ ] Create repository CRUD endpoints
- [ ] Integrate with existing analysis
- [ ] Add analysis history tracking
- [ ] Implement repository search/filter

### Week 3: Frontend Auth
- [ ] Set up AuthContext
- [ ] Create login/register pages
- [ ] Implement ProtectedRoute
- [ ] Add API interceptors
- [ ] Implement token refresh logic
- [ ] Add logout functionality

### Week 3-4: Dashboard
- [ ] Create user dashboard
- [ ] Implement saved repositories list
- [ ] Add repository detail page
- [ ] Create analysis history view
- [ ] Add new analysis button
- [ ] Implement repository management

### Week 4: Polish & Security
- [ ] Add rate limiting
- [ ] Implement email verification
- [ ] Add password reset flow
- [ ] Set up caching
- [ ] Add database indexes
- [ ] Implement proper error handling
- [ ] Add API documentation (Swagger)
- [ ] Write unit tests

---

## 🔑 Environment Variables

```bash
# Database
DB_PASSWORD=your_secure_password

# JWT (Generate with: openssl rand -base64 64)
JWT_SECRET=your_generated_jwt_secret

# Email (for verification)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USERNAME=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

# GitHub (for repo info)
GITHUB_TOKEN=your_github_token
```

---

## 🎯 Success Criteria

1. **Authentication**
   - Users can register with email/password
   - Users can login and receive JWT tokens
   - Tokens automatically refresh when expired
   - Users can securely logout

2. **Repository Management**
   - Users can save repositories to their account
   - Users can view all saved repositories
   - Users can see analysis history for each repo
   - Users can delete saved repositories

3. **User Profile**
   - Users can update their profile information
   - Users can change their password
   - Users can set preferences (theme, notifications)

4. **Dashboard**
   - Clean, intuitive user interface
   - Quick stats overview
   - Easy navigation to repositories
   - Recent activity feed

5. **Security**
   - All endpoints (except auth) require authentication
   - Passwords are properly hashed (BCrypt)
   - JWT tokens are securely generated and validated
   - Rate limiting prevents abuse

---

## 📝 Next Steps

1. **Start with Phase 1**: Set up the database and create migrations
2. **Implement Phase 2**: Add authentication backend
3. **Build Phase 3**: Create user management APIs
4. **Work on Phase 5**: Build frontend authentication UI
5. **Implement Phase 6**: Create the dashboard and repository features
6. **Complete Phase 7**: Add security and performance enhancements

Ready to start implementation! 🚀
