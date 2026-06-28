# Authentication & Authorization Roadmap

## Overview
This roadmap outlines the implementation of user authentication, authorization, and profile management features for RepoRadar application.

---

## Phase 1: Database Setup & User Domain

### Backend Tasks

#### 1.1 Database Schema Design
- [ ] Add PostgreSQL dependency to `pom.xml`
- [ ] Configure database connection in `application.yml`
- [ ] Create database migration files (Flyway/Liquibase)
  ```sql
  -- Users table
  CREATE TABLE users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      username VARCHAR(50) UNIQUE NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      full_name VARCHAR(100),
      avatar_url VARCHAR(255),
      bio TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      is_active BOOLEAN DEFAULT true,
      role VARCHAR(20) DEFAULT 'USER'
  );

  -- User repositories table
  CREATE TABLE user_repositories (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      repo_url VARCHAR(500) NOT NULL,
      repo_name VARCHAR(255),
      description TEXT,
      is_public BOOLEAN DEFAULT false,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      last_analyzed_at TIMESTAMP
  );

  -- Analysis requests (with user association)
  CREATE TABLE analysis_requests (
      id UUID PRIMARY KEY,
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      repo_url VARCHAR(500) NOT NULL,
      status VARCHAR(20) DEFAULT 'PENDING',
      result JSONB,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      completed_at TIMESTAMP
  );

  -- Create indexes
  CREATE INDEX idx_users_email ON users(email);
  CREATE INDEX idx_users_username ON users(username);
  CREATE INDEX idx_user_repos_user_id ON user_repositories(user_id);
  CREATE INDEX idx_analysis_user_id ON analysis_requests(user_id);
  ```

#### 1.2 Domain Models
- [ ] Create `User` entity in `common-domain`
  ```java
  // common-domain/src/main/java/com/reporoast/common/domain/User.java
  public class User {
      private UUID id;
      private String username;
      private String email;
      private String passwordHash;
      private String fullName;
      private String avatarUrl;
      private String bio;
      private LocalDateTime createdAt;
      private LocalDateTime updatedAt;
      private boolean isActive;
      private UserRole role;
  }
  ```

- [ ] Create `UserRole` enum
  ```java
  public enum UserRole {
      USER, ADMIN, PREMIUM
  }
  ```

- [ ] Create `UserRepository` entity
- [ ] Create `AuthenticationRequest/Response` DTOs

---

## Phase 2: Authentication Implementation

### Backend Tasks

#### 2.1 Security Configuration
- [ ] Add Spring Security dependencies
  ```xml
  <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-security</artifactId>
  </dependency>
  <dependency>
      <groupId>io.jsonwebtoken</groupId>
      <artifactId>jjwt-api</artifactId>
  </dependency>
  <dependency>
      <groupId>io.jsonwebtoken</groupId>
      <artifactId>jjwt-impl</artifactId>
  </dependency>
  <dependency>
      <groupId>io.jsonwebtoken</groupId>
      <artifactId>jjwt-jackson</artifactId>
  </dependency>
  ```

- [ ] Create JWT utility class
  ```java
  // backend-api/src/main/java/com/reporoast/api/security/JwtUtil.java
  public class JwtUtil {
      public String generateToken(UserDetails userDetails);
      public String extractUsername(String token);
      public boolean validateToken(String token);
  }
  ```

- [ ] Create `UserDetailsService` implementation
- [ ] Create `SecurityConfig` class
  ```java
  @Configuration
  @EnableWebSecurity
  public class SecurityConfig {
      // Configure HTTP security
      // JWT authentication filter
      // CORS configuration
      // Public endpoints: /api/auth/*
      // Protected endpoints: /api/repo/*
  }
  ```

- [ ] Create JWT authentication filter
  ```java
  public class JwtAuthenticationFilter extends OncePerRequestFilter {
      @Override
      protected void doFilterInternal(HttpServletRequest request,
                                      HttpServletResponse response,
                                      FilterChain filterChain)
  }
  ```

#### 2.2 Authentication Controllers
- [ ] Create `AuthController` in `backend-api`
  ```java
  @RestController
  @RequestMapping("/api/auth")
  public class AuthController {

      @PostMapping("/register")
      public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request);

      @PostMapping("/login")
      public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request);

      @PostMapping("/logout")
      public ResponseEntity<Void> logout();

      @PostMapping("/refresh-token")
      public ResponseEntity<TokenResponse> refreshToken(@RequestBody RefreshTokenRequest request);

      @GetMapping("/verify")
      public ResponseEntity<Boolean> verifyToken(@RequestParam String token);
  }
  ```

- [ ] Create `AuthService`
  ```java
  @Service
  public class AuthService {
      public AuthResponse register(RegisterRequest request);
      public AuthResponse login(LoginRequest request);
      public void logout(String token);
      public TokenResponse refreshToken(String refreshToken);
  }
  ```

#### 2.3 Password Management
- [ ] Implement password hashing (BCrypt)
- [ ] Add password validation
  - Minimum 8 characters
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one number
  - At least one special character

- [ ] Create `PasswordResetRequest` feature
- [ ] Implement email verification

---

## Phase 3: User Profile & Repository Management

### Backend Tasks

#### 3.1 User Profile Controller
- [ ] Create `UserProfileController`
  ```java
  @RestController
  @RequestMapping("/api/users")
  public class UserProfileController {

      @GetMapping("/profile")
      public ResponseEntity<UserProfileResponse> getCurrentUser();

      @PutMapping("/profile")
      public ResponseEntity<UserProfileResponse> updateProfile(@RequestBody UpdateProfileRequest request);

      @PostMapping("/profile/avatar")
      public ResponseEntity<String> uploadAvatar(@RequestParam MultipartFile file);

      @GetMapping("/repositories")
      public ResponseEntity<List<UserRepository>> getUserRepositories();

      @PostMapping("/repositories")
      public ResponseEntity<UserRepository> addRepository(@RequestBody AddRepoRequest request);

      @DeleteMapping("/repositories/{repoId}")
      public ResponseEntity<Void> removeRepository(@PathVariable UUID repoId);

      @GetMapping("/analysis-history")
      public ResponseEntity<List<AnalysisRequest>> getAnalysisHistory();
  }
  ```

#### 3.2 Repository Service
- [ ] Create `UserRepositoryService`
  ```java
  @Service
  public class UserRepositoryService {
      public UserRepository addRepository(UUID userId, String repoUrl);
      public void removeRepository(UUID repoId);
      public List<UserRepository> getUserRepositories(UUID userId);
      public UserRepository getRepository(UUID repoId);
  }
  ```

- [ ] Update `RepoAnalysisService` to associate requests with users

### Frontend Tasks

#### 3.3 Authentication UI Components
- [ ] Create `Login.tsx` component
- [ ] Create `Register.tsx` component
- [ ] Create `ForgotPassword.tsx` component
- [ ] Create `ResetPassword.tsx` component

#### 3.4 Profile UI Components
- [ ] Create `Profile.tsx` component
- [ ] Create `ProfileEdit.tsx` component
- [ ] Create `AvatarUpload.tsx` component
- [ ] Create `UserRepositories.tsx` component
- [ ] Create `MyRepositories.tsx` component

#### 3.5 Navigation Updates
- [ ] Add login/register links to navigation
- [ ] Add user menu after login
- [ ] Add profile link
- [ ] Add logout functionality

---

## Phase 4: Authorization & Security

### Backend Tasks

#### 4.1 Role-Based Access Control
- [ ] Create custom annotations
  ```java
  @Target({ElementType.METHOD, ElementType.TYPE})
  @Retention(RetentionPolicy.RUNTIME)
  @PreAuthorize("hasRole('ADMIN')")
  public @interface IsAdmin {
  }

  @Target({ElementType.METHOD, ElementType.TYPE})
  @Retention(RetentionPolicy.RUNTIME)
  @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
  public @interface IsUser {
  }
  ```

- [ ] Implement resource ownership check
  ```java
  @Component
  public class ResourceOwnershipChecker {
      public boolean isOwner(UUID userId, UUID resourceId);
  }
  ```

#### 4.2 Rate Limiting
- [ ] Add Spring Boot Starter Rate Limiter
- [ ] Configure rate limits per endpoint
  - Authentication endpoints: 5 requests per minute
  - Analysis endpoints: 10 requests per minute
  - Profile endpoints: 20 requests per minute

#### 4.3 Security Headers
- [ ] Configure security headers
  - X-Frame-Options
  - X-Content-Type-Options
  - X-XSS-Protection
  - Content-Security-Policy
  - Strict-Transport-Security

---

## Phase 5: Frontend Integration

### Frontend Tasks

#### 5.1 State Management
- [ ] Install Redux Toolkit or Zustand
  ```bash
  npm install @reduxjs/toolkit react-redux
  # OR
  npm install zustand
  ```

- [ ] Create auth store
  ```typescript
  // src/store/authStore.ts
  interface AuthState {
      user: User | null;
      token: string | null;
      isAuthenticated: boolean;
      login: (credentials: LoginRequest) => Promise<void>;
      register: (data: RegisterRequest) => Promise<void>;
      logout: () => void;
  }
  ```

- [ ] Create user store for profile data
- [ ] Create repositories store

#### 5.2 API Client Updates
- [ ] Update API client to include JWT token
  ```typescript
  const api = axios.create({
      baseURL: 'http://localhost:8080/api'
  });

  api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
          config.headers.Authorization = `Bearer ${token}`;
      }
      return config(config);
  });
  ```

- [ ] Add token refresh interceptor
- [ ] Handle 401 unauthorized responses

#### 5.3 Route Protection
- [ ] Create protected route component
  ```typescript
  // src/components/ProtectedRoute.tsx
  const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
      const { isAuthenticated } = useAuthStore();
      return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
  };
  ```

- [ ] Update App.tsx with route protection
- [ ] Add authentication check on app load

---

## Phase 6: Testing

### Backend Tests
- [ ] Unit tests for AuthService
- [ ] Unit tests for UserService
- [ ] Unit tests for JWT utility
- [ ] Integration tests for authentication endpoints
- [ ] Integration tests for profile endpoints
- [ ] Security tests (penetration testing)

### Frontend Tests
- [ ] Unit tests for Login component
- [ ] Unit tests for Register component
- [ ] Unit tests for Profile components
- [ ] Integration tests for auth flow
- [ ] E2E tests with Playwright or Cypress

---

## Phase 7: Deployment & Monitoring

### Deployment Tasks
- [ ] Update environment variables
  - JWT_SECRET
  - JWT_EXPIRATION
  - REFRESH_TOKEN_EXPIRATION
  - DATABASE_URL

- [ ] Update Docker Compose with PostgreSQL
- [ ] Configure production database
- [ ] Set up database backups

### Monitoring
- [ ] Add authentication metrics
- [ ] Track failed login attempts
- [ ] Monitor token refresh rates
- [ ] Set up alerts for suspicious activity

---

## Implementation Order

### Week 1-2: Foundation
1. Database setup and schema
2. User domain models
3. Basic authentication endpoints

### Week 3-4: Security
1. JWT implementation
2. Spring Security configuration
3. Password management

### Week 5-6: User Features
1. User profile endpoints
2. Repository management
3. Frontend auth UI

### Week 7-8: Authorization
1. Role-based access control
2. Resource ownership
3. Rate limiting

### Week 9-10: Polish
1. Frontend integration
2. Testing
3. Documentation

---

## API Endpoints Summary

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/verify` - Verify token validity

### User Profile
- `GET /api/users/profile` - Get current user profile
- `PUT /api/users/profile` - Update user profile
- `POST /api/users/profile/avatar` - Upload avatar

### User Repositories
- `GET /api/users/repositories` - Get user's repositories
- `POST /api/users/repositories` - Add new repository
- `DELETE /api/users/repositories/{id}` - Remove repository
- `GET /api/users/analysis-history` - Get analysis history

### Analysis (Updated)
- `POST /api/repo/analyze` - Submit repository for analysis (requires auth)
- `GET /api/repo/status/{requestId}` - Get analysis status (requires auth)

---

## Security Considerations

1. **JWT Storage**: Store JWT in httpOnly cookies or secure localStorage
2. **Password Strength**: Enforce strong password requirements
3. **Token Expiration**: Set appropriate expiration times (access: 15min, refresh: 7days)
4. **HTTPS**: Always use HTTPS in production
5. **Rate Limiting**: Implement rate limiting to prevent brute force attacks
6. **Input Validation**: Validate all inputs on both client and server
7. **SQL Injection**: Use parameterized queries
8. **XSS Protection**: Sanitize user-generated content
9. **CSRF Protection**: Implement CSRF tokens for state-changing operations

---

## Database Schema Visual

```
┌─────────────────┐       ┌──────────────────────┐
│      users       │       │  user_repositories   │
├─────────────────┤       ├──────────────────────┤
│ id (UUID) PK    │──┐    │ id (UUID) PK         │
│ username        │  │    │ user_id (UUID) FK────│──┐
│ email           │  │    │ repo_url             │  │
│ password_hash   │  │    │ repo_name            │  │
│ full_name       │  │    │ description          │  │
│ avatar_url      │  │    │ is_public            │  │
│ bio             │  │    │ created_at           │  │
│ created_at      │  │    │ last_analyzed_at     │  │
│ updated_at      │  │    └──────────────────────┘  │
│ is_active       │  │                               │
│ role            │  │    ┌─────────────────────┐   │
└─────────────────┘  │    │ analysis_requests    │   │
                     │    ├─────────────────────┤   │
                     └────│ id (UUID) PK         │◄──┤
                          │ user_id (UUID) FK────│
                          │ repo_url             │
                          │ status               │
                          │ result (JSONB)       │
                          │ created_at           │
                          │ completed_at         │
                          └─────────────────────┘
```

---

## Next Steps

1. Review and approve this roadmap
2. Set up the database
3. Begin Phase 1 implementation
4. Create GitHub issues for each phase
5. Assign tasks to team members
6. Start development! 🚀

---

*Last Updated: June 27, 2026*
