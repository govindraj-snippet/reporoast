package com.reporoast.api.security;

import com.reporoast.common.domain.User;
import com.reporoast.common.domain.UserRole;
import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;
import java.util.UUID;

/**
 * Custom UserDetails implementation for Spring Security
 * Note: This file should be named UserDetailsImpl.java to match the class name
 * Keeping as UserDetailsServiceImpl for now to match existing file structure
 */
@Getter
@AllArgsConstructor
public class UserDetailsServiceImpl implements UserDetails {

    private UUID id;
    private String username;
    private String email;
    private String password;
    private UserRole role;
    private boolean isActive;

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + role.name());
        return Collections.singletonList(authority);
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return email; // Using email as the username for authentication
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return isActive;
    }

    /**
     * Create UserDetails from User entity
     */
    public static UserDetailsServiceImpl build(User user) {
        return new UserDetailsServiceImpl(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getPasswordHash(),
                user.getRole(),
                user.isActive()
        );
    }
}
