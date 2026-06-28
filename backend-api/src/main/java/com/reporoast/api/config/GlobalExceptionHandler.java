package com.reporoast.api.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

/**
 * Global exception handler for the API
 */
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    /**
     * Handle validation errors
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationExceptions(
            MethodArgumentNotValidException ex) {

        Map<String, Object> errors = new HashMap<>();
        Map<String, String> fieldErrors = new HashMap<>();

        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            fieldErrors.put(fieldName, errorMessage);
        });

        errors.put("status", HttpStatus.BAD_REQUEST.value());
        errors.put("message", "Validation failed");
        errors.put("errors", fieldErrors);

        log.warn("Validation error: {}", fieldErrors);

        return ResponseEntity.badRequest().body(errors);
    }

    /**
     * Handle illegal argument exceptions
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalArgumentException(
            IllegalArgumentException ex) {

        Map<String, Object> error = new HashMap<>();
        error.put("status", HttpStatus.BAD_REQUEST.value());
        error.put("message", ex.getMessage());

        log.warn("Illegal argument: {}", ex.getMessage());

        return ResponseEntity.badRequest().body(error);
    }

    /**
     * Handle authentication runtime exceptions
     */
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException ex) {
        Map<String, Object> error = new HashMap<>();

        // Check if it's an authentication-related error
        String message = ex.getMessage();
        if (message != null) {
            if (message.contains("Email already registered") ||
                message.contains("Username already taken")) {
                error.put("status", HttpStatus.CONFLICT.value());
                error.put("message", message);
                log.warn("Registration conflict: {}", message);
                return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
            } else if (message.contains("Bad credentials") ||
                       message.contains("Authentication failed") ||
                       message.contains("Unauthorized access")) {
                error.put("status", HttpStatus.UNAUTHORIZED.value());
                error.put("message", "Unauthorized access - valid JWT token required");
                log.warn("Authentication failed: {}", message);
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
            } else if (message.contains("deactivated") ||
                       message.contains("not active")) {
                error.put("status", HttpStatus.FORBIDDEN.value());
                error.put("message", message);
                log.warn("Account deactivated: {}", message);
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
            } else if (message.contains("User not found")) {
                error.put("status", HttpStatus.NOT_FOUND.value());
                error.put("message", message);
                log.warn("User not found: {}", message);
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
            } else if (message.contains("Invalid refresh token") ||
                       message.contains("Token expired")) {
                error.put("status", HttpStatus.UNAUTHORIZED.value());
                error.put("message", message);
                log.warn("Token validation failed: {}", message);
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
            }
        }

        // Default runtime exception handling
        error.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        error.put("message", "An unexpected error occurred");

        log.error("Unexpected runtime error", ex);

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }

    /**
     * Handle general exceptions
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneralException(Exception ex) {
        Map<String, Object> error = new HashMap<>();
        error.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        error.put("message", "An unexpected error occurred");

        log.error("Unexpected error", ex);

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }
}
