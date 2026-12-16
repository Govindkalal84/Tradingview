package com.tradingview.auth_user_service.controller;

import com.tradingview.auth_user_service.model.User;
import com.tradingview.auth_user_service.repository.UserRepository;
import com.tradingview.auth_user_service.service.JwtService;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    @GetMapping("/providers")
    public Map<String, String> getProviders() {
        return Map.of(
                "google", "/oauth2/authorization/google",
                "github", "/oauth2/authorization/github",
                "linkedin", "/oauth2/authorization/linkedin"
        );
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Missing Bearer token"));
        }
        try {
            String token = authHeader.substring(7);
            Claims claims = jwtService.parseToken(token);
            User user = userRepository.findByEmail(claims.getSubject())
                    .orElse(null);
            if (user == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "User not found"));
            }
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Invalid or expired token"));
        }
    }
}