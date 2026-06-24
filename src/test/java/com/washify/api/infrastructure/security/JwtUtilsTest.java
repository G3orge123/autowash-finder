package com.washify.api.infrastructure.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class JwtUtilsTest {

    private JwtUtils jwtUtils;

    private static final String SECRET = "testSecretKeyForWashify1234567890ABCDEF123456";

    @BeforeEach
    void setUp() {
        jwtUtils = new JwtUtils();
        ReflectionTestUtils.setField(jwtUtils, "jwtSecret", SECRET);
        ReflectionTestUtils.setField(jwtUtils, "jwtExpirationMs", 3_600_000);
    }

    private Authentication mockAuth(String username) {
        UserDetails userDetails = mock(UserDetails.class);
        when(userDetails.getUsername()).thenReturn(username);
        when(userDetails.getAuthorities()).thenReturn(Collections.emptyList());

        Authentication auth = mock(Authentication.class);
        when(auth.getPrincipal()).thenReturn(userDetails);
        return auth;
    }

    @Test
    void shouldGenerateValidToken() {
        String token = jwtUtils.generateJwtToken(mockAuth("user@washify.com"));
        assertNotNull(token);
        assertTrue(jwtUtils.validateJwtToken(token));
    }

    @Test
    void shouldExtractCorrectUsername() {
        String token = jwtUtils.generateJwtToken(mockAuth("george@test.com"));
        assertEquals("george@test.com", jwtUtils.getUserNameFromJwtToken(token));
    }

    @Test
    void shouldReturnFalseForTamperedToken() {
        String token = jwtUtils.generateJwtToken(mockAuth("user@washify.com"));
        assertFalse(jwtUtils.validateJwtToken(token + "tampered"));
    }

    @Test
    void shouldReturnFalseForRandomString() {
        assertFalse(jwtUtils.validateJwtToken("not.a.jwt.token"));
    }
}
