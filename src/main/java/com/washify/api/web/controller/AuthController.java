package com.washify.api.web.controller;

import com.washify.api.core.dto.*;
import com.washify.api.core.service.AuthService;
import com.washify.api.infrastructure.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final AuthService authService;
    private final JwtUtils jwtUtils;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest) {
        if (loginRequest.email() == null || loginRequest.email().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email-ul este obligatoriu."));
        }
        if (loginRequest.password() == null || loginRequest.password().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Parola este obligatorie."));
        }

        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.email(), loginRequest.password())
            );
            SecurityContextHolder.getContext().setAuthentication(authentication);

            String jwt = jwtUtils.generateJwtToken(authentication);
            List<String> roles = authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .toList();

            return ResponseEntity.ok(new AuthResponse(jwt, loginRequest.email(), roles));
        } catch (BadCredentialsException e) {
            return ResponseEntity.status(401).body(Map.of("error", "Email sau parolă incorectă."));
        } catch (DisabledException e) {
            return ResponseEntity.status(403).body(Map.of("error", "Contul este dezactivat."));
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody RegisterRequest request) {
        if (request.email() == null || request.email().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email-ul este obligatoriu."));
        }
        if (request.password() == null || request.password().length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "Parola trebuie să aibă cel puțin 6 caractere."));
        }
        if (request.firstName() == null || request.firstName().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Prenumele este obligatoriu."));
        }
        if (request.lastName() == null || request.lastName().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Numele de familie este obligatoriu."));
        }

        try {
            authService.register(request);
            return ResponseEntity.ok(Map.of("message", "Cont creat cu succes! Te poți autentifica."));
        } catch (RuntimeException e) {
            String msg = e.getMessage();
            if (msg != null && msg.contains("deja înregistrat")) {
                return ResponseEntity.status(409).body(Map.of("error", "Există deja un cont cu acest email."));
            }
            return ResponseEntity.badRequest().body(Map.of("error", msg != null ? msg : "Eroare la înregistrare."));
        }
    }
}
