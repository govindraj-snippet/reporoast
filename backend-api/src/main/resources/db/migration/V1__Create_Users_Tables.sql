-- RepoRadar Authentication & User Management Schema
-- Version 1.0
-- Step 3: Database Migration Implementation

-- Enable UUID extension (required for uuid_generate_v4)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table with all required fields
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    avatar_url VARCHAR(500),
    bio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    role VARCHAR(20) DEFAULT 'USER',
    CONSTRAINT valid_role CHECK (role IN ('USER', 'ADMIN', 'PREMIUM'))
);

-- User repositories table (for repository association feature)
CREATE TABLE user_repositories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    repo_url VARCHAR(500) NOT NULL,
    repo_name VARCHAR(255),
    description TEXT,
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_analyzed_at TIMESTAMP,
    UNIQUE(user_id, repo_url)
);

-- Refresh tokens table (for JWT refresh token functionality)
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMP,
    is_revoked BOOLEAN DEFAULT false
);

-- Create indexes for optimal query performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_user_repos_user_id ON user_repositories(user_id);
CREATE INDEX idx_user_repos_public ON user_repositories(is_public);
CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);
CREATE INDEX idx_refresh_tokens_expires ON refresh_tokens(expires_at) WHERE is_revoked = false;

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at on user records
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default admin user
-- Username: admin
-- Email: admin@reporadar.com
-- Password: Admin123! (BCrypt hash)
INSERT INTO users (username, email, password_hash, full_name, role)
VALUES ('admin', 'admin@reporadar.com',
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
        'System Administrator', 'ADMIN')
ON CONFLICT (username) DO NOTHING;

-- Create a comment for documentation
COMMENT ON TABLE users IS 'Core user table for authentication and profile management';
COMMENT ON TABLE user_repositories IS 'User-associated GitHub repositories for tracking';
COMMENT ON TABLE refresh_tokens IS 'JWT refresh tokens for extended authentication sessions';
COMMENT ON COLUMN users.role IS 'User role: USER, ADMIN, or PREMIUM';
COMMENT ON COLUMN users.is_active IS 'Account status - inactive accounts cannot authenticate';
