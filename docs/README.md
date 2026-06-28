# Authentication Documentation Index

This folder contains comprehensive documentation for implementing authentication, authorization, and user profile features in RepoRadar.

---

## 📁 Documentation Files

### 1. [AUTHORIZATION_ROADMAP.md](./AUTHORIZATION_ROADMAP.md)
**Complete Roadmap for Authentication Implementation**

A comprehensive 7-phase roadmap covering:
- Phase 1: Database Setup & User Domain
- Phase 2: Authentication Implementation
- Phase 3: User Profile & Repository Management
- Phase 4: Authorization & Security
- Phase 5: Frontend Integration
- Phase 6: Testing
- Phase 7: Deployment & Monitoring

**Includes:**
- Detailed task breakdowns
- API endpoint specifications
- Database schema diagrams
- Security considerations
- Implementation timeline (10-week plan)

---

### 2. [AUTH_IMPLEMENTATION_GUIDE.md](./AUTH_IMPLEMENTATION_GUIDE.md)
**Quick Start Implementation Guide**

Step-by-step instructions for:
- Backend setup (Spring Boot Security)
- Frontend setup (React + Zustand)
- JWT configuration
- Database migrations
- Code examples for all components

**Perfect for:** Developers starting implementation immediately

---

### 3. Database Migration
**File:** [`../backend-api/src/main/resources/db/migration/V1__Create_Users_Tables.sql`](../backend-api/src/main/resources/db/migration/V1__Create_Users_Tables.sql)

Ready-to-use SQL migration file including:
- Users table
- User repositories table
- Refresh tokens table
- Indexes and triggers
- Default admin user

---

## 🚀 Quick Reference

### API Endpoints

#### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| POST | `/api/auth/refresh` | Refresh access token |
| GET | `/api/auth/verify` | Verify token validity |

#### User Profile
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/profile` | Get current user profile |
| PUT | `/api/users/profile` | Update user profile |
| POST | `/api/users/profile/avatar` | Upload avatar |

#### User Repositories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/repositories` | Get user's repositories |
| POST | `/api/users/repositories` | Add new repository |
| DELETE | `/api/users/repositories/{id}` | Remove repository |
| GET | `/api/users/analysis-history` | Get analysis history |

---

## 📋 Implementation Checklist

### Phase 1: Foundation (Week 1-2)
- [ ] Review documentation
- [ ] Set up PostgreSQL database
- [ ] Add Spring Security dependencies
- [ ] Run database migrations
- [ ] Create User domain models
- [ ] Test database connection

### Phase 2: Authentication (Week 3-4)
- [ ] Implement JWT utility
- [ ] Create Spring Security config
- [ ] Build auth controllers
- [ ] Implement password hashing
- [ ] Test authentication endpoints

### Phase 3: User Features (Week 5-6)
- [ ] Create user profile endpoints
- [ ] Implement repository management
- [ ] Build React auth UI
- [ ] Create profile components
- [ ] Integrate with API

### Phase 4: Security (Week 7-8)
- [ ] Add role-based access control
- [ ] Implement rate limiting
- [ ] Configure security headers
- [ ] Add resource ownership checks
- [ ] Security audit

### Phase 5: Testing & Deployment (Week 9-10)
- [ ] Unit tests for auth
- [ ] Integration tests
- [ ] Frontend E2E tests
- [ ] Performance testing
- [ ] Deploy to production

---

## 🔐 Security Best Practices

1. **Never commit secrets** - Use environment variables
2. **Strong passwords** - Enforce complexity requirements
3. **JWT expiration** - Access: 15min, Refresh: 7days
4. **HTTPS only** - Required in production
5. **Rate limiting** - Prevent brute force attacks
6. **Input validation** - Both client and server
7. **SQL injection protection** - Use parameterized queries
8. **XSS prevention** - Sanitize user content
9. **CSRF tokens** - For state-changing operations

---

## 🛠️ Technology Stack

### Backend
- **Framework:** Spring Boot 2.7.18
- **Security:** Spring Security + JWT
- **Database:** PostgreSQL 15
- **Migrations:** Flyway
- **Password Hashing:** BCrypt

### Frontend
- **Framework:** React 18
- **State Management:** Zustand
- **HTTP Client:** Axios
- **Routing:** React Router
- **Styling:** TailwindCSS

---

## 📊 Database Schema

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
└─────────────────┘  │    │  refresh_tokens     │   │
                     │    ├─────────────────────┤   │
                     └────│ id (UUID) PK         │   │
                          │ user_id (UUID) FK────│   │
                          │ token                │   │
                          │ expires_at           │   │
                          │ created_at           │   │
                          │ revoked_at           │   │
                          │ is_revoked           │   │
                          └─────────────────────┘   │
                                                   │
                              ┌─────────────────────┴────┐
                              │   analysis_requests       │
                              ├──────────────────────────┤
                              │ id (UUID) PK              │
                              │ user_id (UUID) FK────────│
                              │ repo_url                  │
                              │ status                    │
                              │ result (JSONB)            │
                              │ created_at                │
                              │ completed_at              │
                              └──────────────────────────┘
```

---

## 🧪 Testing Commands

### Backend Tests
```bash
cd backend-api
mvn test
mvn verify
```

### Frontend Tests
```bash
cd frontend
npm test
npm run test:e2e
```

### Manual Testing
```bash
# Register new user
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"Test123!","fullName":"Test User"}'

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!"}'

# Get profile (with token)
curl -X GET http://localhost:8080/api/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 📞 Support & Questions

For questions or issues during implementation:
1. Check the main [ROADMAP.md](../ROADMAP.md)
2. Review [QUICKSTART.md](../QUICKSTART.md)
3. Refer to [AUTHORIZATION_ROADMAP.md](./AUTHORIZATION_ROADMAP.md) for detailed guidance

---

## 🔄 Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | June 27, 2026 | Initial authentication documentation |

---

*Last Updated: June 27, 2026*
