# Authentication & Authorization - Complete Implementation Plan

## Project: RepoRadar
**Document Version:** 1.0
**Last Updated:** June 28, 2026
**Status:** Phase 1 Complete, Phase 2 Pending

---

## Executive Summary

This document provides a comprehensive overview of the authentication and authorization implementation status for RepoRadar, detailing completed features, pending work, and a phased implementation plan to reach full completion.

---

## Current Status Overview

### Progress by Phase

| Phase | Description | Status | Completion |
|-------|-------------|--------|------------|
| Phase 1 | Backend Authentication Core | ✅ Complete | 100% |
| Phase 2 | Frontend Authentication UI | ❌ Not Started | 0% |
| Phase 3 | User Profile Management | ⚠️ Partial | 40% |
| Phase 4 | Repository Management | ❌ Not Started | 0% |
| Phase 5 | Authorization & Security | ⚠️ Partial | 30% |
| Phase 6 | Testing & Documentation | ⚠️ Partial | 20% |

**Overall Progress: 32% Complete**

---

## Detailed Feature Status

### ✅ COMPLETED FEATURES

#### Backend - Phase 1: Authentication Core (100%)

| Feature | Component | Status | Notes |
|---------|-----------|--------|-------|
| **Database Schema** | PostgreSQL Migration | ✅ | Users, user_repositories, refresh_tokens tables created |
| **Domain Models** | User Entity | ✅ | All fields implemented (id, username, email, password_hash, etc.) |
| | UserRole Enum | ✅ | USER, ADMIN, PREMIUM roles defined |
| | DTOs | ✅ | LoginRequest, RegisterRequest, AuthResponse, etc. |
| **Security** | JWT Utility | ✅ | Token generation, validation, refresh supported |
| | Security Config | ✅ | Spring Security configured with JWT filter |
| | JWT Filter | ✅ | OncePerRequestFilter implementation |
| | Password Encoder | ✅ | BCrypt encryption |
| **Authentication** | AuthController | ✅ | register, login, /me, refresh, updateProfile endpoints |
| | AuthService | ✅ | Business logic for all auth operations |
| | UserRepository | ✅ | JPA repository interface |
| **Infrastructure** | Docker PostgreSQL | ✅ | Running on port 5433 |
| | Flyway Migration | ✅ | Schema version 1 validated |
| | CORS Configuration | ✅ | Allows localhost:3000, localhost:5173 |

#### API Endpoints - Working (100%)

| Endpoint | Method | Status | Test Result |
|----------|--------|--------|-------------|
| `/api/health` | GET | ✅ | Returns "RepoRoast API is running!" |
| `/api/auth/register` | POST | ✅ | Creates user, returns JWT tokens |
| `/api/auth/login` | POST | ✅ | Validates credentials, issues tokens |
| `/api/auth/me` | GET | ✅ | Returns user profile (requires JWT) |
| `/api/auth/refresh` | POST | ✅ | Issues new access token |
| `/api/auth/profile` | PUT | ✅ | Updates user profile (requires JWT) |

---

### ⚠️ PARTIALLY COMPLETED FEATURES

#### Phase 3: User Profile Management (40%)

| Feature | Component | Status | Missing |
|---------|-----------|--------|---------|
| Profile Read | GET /api/auth/me | ✅ | - |
| Profile Update | PUT /api/auth/profile | ✅ | - |
| Avatar Upload | POST /api/users/profile/avatar | ❌ | Not implemented |
| Profile Picture Storage | File Service | ❌ | Not implemented |
| Profile Validation | Request Validators | ⚠️ | Basic validation only |

#### Phase 5: Authorization & Security (30%)

| Feature | Component | Status | Missing |
|---------|-----------|--------|---------|
| JWT Authentication | JwtAuthenticationFilter | ✅ | - |
| Role-Based Access | @PreAuthorize | ⚠️ | Basic role check, no custom annotations |
| Resource Ownership | Ownership Checker | ❌ | Not implemented |
| Rate Limiting | Bucket4j / Resilience4j | ❌ | Not implemented |
| Security Headers | Security Headers Config | ❌ | Not implemented |
| Password Policy | Password Validator | ⚠️ | Basic length check only |

---

### ❌ NOT STARTED FEATURES

#### Phase 2: Frontend Authentication UI (0%)

| Feature | Component | Priority | Notes |
|---------|-----------|----------|-------|
| State Management | Zustand Auth Store | High | Token storage, user state |
| Login Page | Login.tsx | High | Form, validation, submit |
| Register Page | Register.tsx | High | Form, validation, submit |
| Protected Routes | ProtectedRoute.tsx | High | Route guard component |
| Auth Persistence | LocalStorage / Cookie | High | Token persistence |
| API Interceptor | Axios with JWT | High | Auto token injection |
| Token Refresh | Refresh Logic | Medium | Auto-refresh on 401 |
| Logout Handler | Logout Function | Medium | Clear state, redirect |

#### Phase 4: Repository Management (0%)

| Feature | Component | Priority | Backend | Frontend |
|---------|-----------|----------|---------|----------|
| Add Repository | POST /api/users/repositories | High | ❌ | ❌ |
| List Repositories | GET /api/users/repositories | High | ❌ | ❌ |
| Delete Repository | DELETE /api/users/repositories/{id} | Medium | ❌ | ❌ |
| Update Repository | PUT /api/users/repositories/{id} | Low | ❌ | ❌ |
| Repo Analysis History | GET /api/users/analysis-history | Medium | ❌ | ❌ |
| Public/Private Toggle | PATCH /api/users/repositories/{id}/visibility | Low | ❌ | ❌ |

#### Phase 5: Authorization Extensions (0%)

| Feature | Component | Priority | Notes |
|---------|-----------|----------|-------|
| Custom RBAC Annotations | @IsAdmin, @IsUser | Medium | Method-level security |
| Resource Ownership Check | OwnershipService | High | Users can only access their data |
| Rate Limiting | Resilience4j | High | Prevent abuse |
| Account Lockout | FailedLoginTracker | High | Security measure |
| Email Verification | VerificationToken | Medium | User onboarding |
| Password Reset | ResetToken Flow | Medium | User recovery |

#### Phase 6: Testing & Documentation (20%)

| Feature | Component | Priority | Status |
|---------|-----------|----------|--------|
| Backend Unit Tests | JUnit5 | High | ⚠️ Partial (manual testing done) |
| Backend Integration Tests | @SpringBootTest | High | ❌ |
| Frontend Unit Tests | Jest | Medium | ❌ |
| E2E Tests | Playwright/Cypress | Medium | ❌ |
| API Documentation | Swagger/OpenAPI | High | ❌ |
| User Documentation | README | Medium | ⚠️ Partial |

---

## Implementation Phases

### Phase 2: Frontend Authentication UI 🚀 **[NEXT PHASE]**

**Estimated Duration:** 3-4 days
**Priority:** HIGH
**Dependencies:** None (Backend complete)

#### 2.1 State Management Setup
- [ ] Install Zustand
- [ ] Create authStore.ts
  - user: User | null
  - token: string | null
  - refreshToken: string | null
  - isAuthenticated: boolean
  - login(), register(), logout()
  - persist middleware

#### 2.2 API Client Configuration
- [ ] Create axios instance with base URL
- [ ] Request interceptor (add JWT to headers)
- [ ] Response interceptor (handle 401, refresh token)
- [ ] Error handling wrapper

#### 2.3 Authentication Pages
- [ ] Login.tsx
  - Email/password form
  - Form validation
  - Error display
  - Remember me checkbox
- [ ] Register.tsx
  - Username, email, password, full name
  - Password strength indicator
  - Terms acceptance
  - Email format validation
- [ ] ForgotPassword.tsx (optional for this phase)

#### 2.4 Route Protection
- [ ] ProtectedRoute.tsx component
- [ ] PublicRoute component (redirect if logged in)
- [ ] Update App.tsx routing
- [ ] Redirect to login on 401

#### 2.5 Navigation Integration
- [ ] Add Login/Register buttons to Header (logged out state)
- [ ] Add User menu (logged in state)
- [ ] Profile link
- [ ] Logout button
- [ ] Mobile responsive menu

**Deliverables:**
- Working Login/Register pages
- Protected dashboard route
- JWT persistence across sessions
- Auto token refresh

---

### Phase 3: User Profile Management Completion

**Estimated Duration:** 2-3 days
**Priority:** MEDIUM
**Dependencies:** Phase 2

#### 3.1 Backend Extensions
- [ ] AvatarUploadController
  - POST /api/users/profile/avatar
  - MultipartFile handling
  - Image validation (size, type)
  - S3/local storage integration
- [ ] AvatarStorageService
  - File upload logic
  - URL generation
  - Delete old avatar

#### 3.2 Frontend Profile Pages
- [ ] Profile.tsx (view mode)
  - Display user info
  - Show repositories count
  - Avatar display
- [ ] ProfileEdit.tsx
  - Edit form (name, bio, avatar)
  - Avatar upload component
  - Real-time preview
- [ ] ChangePassword.tsx
  - Current password verification
  - New password confirmation
  - Strength indicator

#### 3.3 Profile Validation
- [ ] Backend validators
  - @ValidEmail
  - @ValidUsername
  - @ValidBio (length, content)
- [ ] Frontend validation
  - Real-time feedback
  - Character limits

**Deliverables:**
- Complete profile management
- Avatar upload functionality
- Password change feature

---

### Phase 4: Repository Management

**Estimated Duration:** 3-4 days
**Priority:** HIGH
**Dependencies:** Phase 2

#### 4.1 Backend Implementation
- [ ] UserRepositoryService
  ```java
  - addRepository(UUID userId, String repoUrl)
  - removeRepository(UUID repoId)
  - getUserRepositories(UUID userId)
  - updateRepository(UUID repoId, UpdateRepoRequest request)
  - setRepositoryVisibility(UUID repoId, boolean isPublic)
  ```
- [ ] UserRepositoryController
  - GET /api/users/repositories
  - POST /api/users/repositories
  - DELETE /api/users/repositories/{id}
  - PUT /api/users/repositories/{id}
  - GET /api/users/analysis-history

#### 4.2 Frontend Repository Management
- [ ] MyRepositories.tsx
  - List user's repositories
  - Add new repository (modal)
  - Delete confirmation
  - Visibility toggle
- [ ] RepositoryCard.tsx
  - Repository info display
  - Last analyzed date
  - Quick analyze button
- [ ] AddRepositoryModal.tsx
  - GitHub URL input
  - URL validation
  - Name/description optional fields

#### 4.3 Analysis Association
- [ ] Update RepoAnalysisService
  - Associate analysis requests with users
  - Filter analysis by user
  - Store analysis history per user
- [ ] AnalysisHistory.tsx
  - Timeline view
  - Filter by status
  - Re-run analysis option

**Deliverables:**
- Users can manage their repositories
- Analysis history per user
- Repository visibility settings

---

### Phase 5: Authorization & Security Enhancement

**Estimated Duration:** 3-4 days
**Priority:** MEDIUM
**Dependencies:** Phase 2

#### 5.1 Role-Based Access Control
- [ ] Custom Security Annotations
  ```java
  @IsAdmin - Admin-only endpoints
  @IsUser - User and Admin endpoints
  @IsOwner - Resource owner verification
  ```
- [ ] ResourceOwnershipChecker
  ```java
  isOwner(UUID userId, UUID resourceId)
  canAccessResource(UUID userId, String resourceType, UUID resourceId)
  ```
- [ ] Apply annotations to controllers
  - Admin-only endpoints
  - Owner-only operations

#### 5.2 Rate Limiting
- [ ] Add Resilience4j dependency
- [ ] Configure rate limits
  - Auth endpoints: 5/min
  - Analysis: 10/min
  - Profile: 20/min
- [ ] Custom rate limit exceptions
- [ ] Rate limit headers in response

#### 5.3 Account Security
- [ ] FailedLoginTracker
  - Track attempts per IP
  - Lock account after 5 failures
  - Unlock after 30 minutes
- [ ] Password Policy
  - Minimum 8 characters
  - Requires uppercase, lowercase, number
  - Special character optional
  - Common password blacklist

#### 5.4 Security Headers
- [ ] SecurityConfig updates
  - X-Frame-Options: DENY
  - X-Content-Type-Options: nosniff
  - X-XSS-Protection
  - Content-Security-Policy
  - Strict-Transport-Security (production)

**Deliverables:**
- Enhanced security posture
- Rate limiting prevents abuse
- Role-based resource access

---

### Phase 6: Testing & Documentation

**Estimated Duration:** 4-5 days
**Priority:** MEDIUM
**Dependencies:** All previous phases

#### 6.1 Backend Testing
- [ ] Unit Tests (JUnit5)
  - AuthService tests
  - JwtUtil tests
  - UserRepositoryService tests
  - Password validation tests
- [ ] Integration Tests
  - Registration flow
  - Login flow
  - Token refresh
  - Protected endpoints
  - Repository CRUD
- [ ] Security Tests
  - Invalid token handling
  - Expired token handling
  - Rate limiting
  - Authorization checks

#### 6.2 Frontend Testing
- [ ] Component Tests (Jest + React Testing Library)
  - Login form
  - Register form
  - Profile edit
  - Repository list
- [ ] Integration Tests
  - Auth flow (register → login → dashboard)
  - Protected routes
  - Token refresh
- [ ] E2E Tests (Playwright)
  - Complete user journey
  - Repository management
  - Profile update

#### 6.3 API Documentation
- [ ] Setup Swagger/OpenAPI
  - Configure SpringDoc
  - Document all endpoints
  - Add examples
  - Security scheme (JWT)
- [ ] API Reference Document
  - Endpoint list
  - Request/response formats
  - Error codes

#### 6.4 User Documentation
- [ ] README updates
  - Setup instructions
  - Environment variables
  - Running the app
- [ ] Auth Guide
  - How to register/login
  - Token management
  - Profile management
- [ ] Developer Guide
  - Architecture overview
  - Adding new endpoints
  - Security best practices

**Deliverables:**
- Comprehensive test coverage
- Complete API documentation
- User and developer guides

---

## Architecture Diagrams

### Current Authentication Flow

```
┌─────────┐     ┌──────────┐     ┌──────────────┐     ┌──────────┐
│ Browser │ ──> │ React UI │ ──> │ Spring Boot  │ ──> │PostgreSQL│
└─────────┘     └──────────┘     └──────────────┘     └──────────┘
                      │                   │
                      │                   ├─ JwtUtil
                      │                   ├─ AuthService
                      │                   ├─ SecurityFilter
                      │                   └─ UserRepository
```

### Proposed Frontend Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                          Frontend                             │
├──────────────────────────────────────────────────────────────┤
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────────────┐ │
│  │  Login.tsx  │   │ Register.tsx│   │  ProtectedRoute.tsx  │ │
│  └─────────────┘   └─────────────┘   └─────────────────────┘ │
│           │                 │                      │          │
│           └─────────────────┴──────────────────┬──────────────┘
│                              │                  │
│                       ┌──────▼──────┐   ┌─────▼─────┐
│                       │ authStore   │   │ apiClient  │
│                       │ (Zustand)   │   │ (Axios)    │
│                       └──────┬──────┘   └─────┬─────┘
│                              │               │
└──────────────────────────────┼───────────────┼───────────────
                               │               │
┌──────────────────────────────▼───────────────▼───────────────┐
│                        Backend API                             │
├──────────────────────────────────────────────────────────────┤
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────────┐ │
│  │AuthController│   │UserController │   │ RepoController    │ │
│  └──────┬───────┘   └──────┬───────┘   └────────┬─────────┘ │
│         │                   │                    │            │
│         └───────────────────┴────────────────────┘          │
│                             │                                 │
│                       ┌─────▼─────┐                          │
│                       │AuthService │                          │
│                       └─────┬─────┘                          │
└─────────────────────────────┼───────────────────────────────┘
                              │
                       ┌──────▼──────┐
                       │ PostgreSQL  │
                       └─────────────┘
```

---

## Database Schema (Current)

```sql
-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    avatar_url VARCHAR(500),
    bio TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    role VARCHAR(20) DEFAULT 'USER'
);

-- User Repositories Table
CREATE TABLE user_repositories (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    repo_url VARCHAR(500) NOT NULL,
    repo_name VARCHAR(255),
    description TEXT,
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMP,
    last_analyzed_at TIMESTAMP,
    UNIQUE(user_id, repo_url)
);

-- Refresh Tokens Table
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP,
    revoked_at TIMESTAMP,
    is_revoked BOOLEAN DEFAULT false
);
```

---

## API Endpoints Summary

### Authentication (✅ Complete)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login user |
| POST | `/api/auth/refresh` | No | Refresh access token |
| GET | `/api/auth/me` | Yes | Get current user profile |
| PUT | `/api/auth/profile` | Yes | Update user profile |

### User Management (⚠️ Partial)

| Method | Endpoint | Auth | Status |
|--------|----------|------|--------|
| POST | `/api/users/profile/avatar` | Yes | ❌ Not Implemented |

### Repository Management (❌ Not Implemented)

| Method | Endpoint | Auth | Status |
|--------|----------|------|--------|
| GET | `/api/users/repositories` | Yes | ❌ Not Implemented |
| POST | `/api/users/repositories` | Yes | ❌ Not Implemented |
| DELETE | `/api/users/repositories/{id}` | Yes | ❌ Not Implemented |
| PUT | `/api/users/repositories/{id}` | Yes | ❌ Not Implemented |
| GET | `/api/users/analysis-history` | Yes | ❌ Not Implemented |

---

## Security Checklist

### Current Security Measures

| Measure | Status | Implementation |
|---------|--------|----------------|
| Password Hashing (BCrypt) | ✅ | Spring Security PasswordEncoder |
| JWT Token Authentication | ✅ | JwtUtil + JwtAuthenticationFilter |
| Token Expiration | ✅ | 15 min access, 7 days refresh |
| CORS Configuration | ✅ | Allowed origins configured |
| SQL Injection Protection | ✅ | JPA parameterized queries |
| Input Validation | ⚠️ | Basic @Valid annotations |
| HTTPS Enforcement | ❌ | Not configured (dev only) |
| Rate Limiting | ❌ | Not implemented |
| Security Headers | ❌ | Not configured |
| CSRF Protection | ❌ | Not needed (JWT) |
| Account Lockout | ❌ | Not implemented |

---

## Environment Variables

### Current Configuration

```yaml
# application.yml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5433/reporadar
    username: repoadmin
    password: admin123

jwt:
  secret: jwt-local-dev-key-...
  expiration: 900000  # 15 minutes
  refresh-expiration: 604800000  # 7 days
```

### Production Requirements

```env
# Database
DB_PASSWORD=<secure-password>
DB_URL=jdbc://postgresql://prod-host:5432/reporadar

# JWT
JWT_SECRET=<minimum-256-bit-secure-random-string>
JWT_EXPIRATION_MS=900000
REFRESH_TOKEN_EXPIRATION_MS=604800000

# CORS
CORS_ALLOWED_ORIGINS=https://repoteller.com

# Storage (for avatars)
AVATAR_STORAGE_TYPE=s3
AWS_S3_BUCKET=repoteller-avatars
AWS_ACCESS_KEY_ID=<key>
AWS_SECRET_ACCESS_KEY=<secret>

# Rate Limiting
RATE_LIMIT_AUTH=5
RATE_LIMIT_ANALYSIS=10
RATE_LIMIT_PROFILE=20
```

---

## Timeline Estimate

### Phase-by-Phase Duration

| Phase | Duration | Start Date | End Date | Dependencies |
|-------|----------|------------|----------|--------------|
| **Phase 2** | 3-4 days | - | - | None |
| **Phase 3** | 2-3 days | - | - | Phase 2 |
| **Phase 4** | 3-4 days | - | - | Phase 2 |
| **Phase 5** | 3-4 days | - | - | Phase 2 |
| **Phase 6** | 4-5 days | - | - | All phases |

**Total Estimated Duration:** 15-20 days

### Suggested Order

```
Week 1: Phase 2 (Frontend Auth UI) ──────┐
                                         │
Week 2: Phase 3 (Profile Management) ◄─┤
                                         ├──► Phase 6
Week 3: Phase 4 (Repository Management)  │   (Testing)
                                         │
Week 4: Phase 5 (Security Enhancement) ◄─┘
```

---

## Risk Assessment

### High Risk Items

| Risk | Impact | Mitigation |
|------|--------|------------|
| Token leakage (localStorage) | High | Consider httpOnly cookies |
| Weak password policy | Medium | Implement strict validation |
| No rate limiting | High | Add Resilience4j |
| Missing CSRF on state-changing ops | Medium | Verify all mutations use JWT |
| S3 bucket misconfiguration | Medium | Follow AWS security best practices |

### Technical Debt

| Item | Priority | Action |
|------|----------|--------|
| Admin password hash in migration | Low | Regenerate and update |
| Duplicate UserDetailsService classes | Low | Remove unused one |
| Partial frontend integration | High | Complete Phase 2 |
| Missing tests | High | Complete Phase 6 |

---

## Success Criteria

### Phase Completion Criteria

**Phase 2 Complete When:**
- [ ] User can register via frontend
- [ ] User can login via frontend
- [ ] Protected routes redirect to login
- [ ] JWT persists across page refresh
- [ ] Token auto-refreshes on expiry

**Phase 3 Complete When:**
- [ ] User can view/edit profile
- [ ] User can upload avatar
- [ ] User can change password
- [ ] Profile updates persist to database

**Phase 4 Complete When:**
- [ ] User can add repositories
- [ ] User can view their repositories
- [ ] User can delete repositories
- [ ] Analysis history shows per user

**Phase 5 Complete When:**
- [ ] Admin-only endpoints protected
- [ ] Users can only access their data
- [ ] Rate limiting active on all endpoints
- [ ] Security headers configured

**Phase 6 Complete When:**
- [ ] >80% code coverage
- [ ] All E2E tests pass
- [ ] API docs generated
- [ ] User guide complete

---

## Next Steps (Immediate Actions)

### This Week

1. **Start Phase 2: Frontend Authentication UI**
   - Install Zustand: `npm install zustand`
   - Create `authStore.ts`
   - Build Login page
   - Build Register page
   - Implement ProtectedRoute

2. **Configure API Client**
   - Create axios instance
   - Add request interceptor
   - Add response interceptor for token refresh

3. **Update Navigation**
   - Add login/register to header
   - Add user menu when logged in
   - Implement logout

### Files to Create (Phase 2)

```
frontend/src/
├── store/
│   └── authStore.ts          # NEW - Zustand auth store
├── lib/
│   └── apiClient.ts          # NEW - Axios with interceptors
├── pages/
│   ├── Login.tsx             # NEW - Login page
│   └── Register.tsx          # NEW - Register page
├── components/
│   ├── ProtectedRoute.tsx   # NEW - Route guard
│   └── UserMenu.tsx          # NEW - User dropdown menu
└── App.tsx                   # UPDATE - Add routes
```

---

## References

### Related Documents

- [AUTHORIZATION_ROADMAP.md](./AUTHORIZATION_ROADMAP.md) - Original detailed roadmap
- [AUTH_IMPLEMENTATION_GUIDE.md](./AUTH_IMPLEMENTATION_GUIDE.md) - Step-by-step guide
- [STEP3_VERIFICATION.md](./STEP3_VERIFICATION.md) - Database migration verification

### External Resources

- [Spring Security Reference](https://docs.spring.io/spring-security/reference/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

---

**Document Status:** Ready for Implementation
**Next Review:** After Phase 2 Completion
