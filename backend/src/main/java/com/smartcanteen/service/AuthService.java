package com.smartcanteen.service;

import com.smartcanteen.domain.User;
import com.smartcanteen.dto.AuthDtos;
import com.smartcanteen.exception.ApiException;
import com.smartcanteen.repo.UserRepository;
import io.jsonwebtoken.Jwts;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecretKey secretKey;
    private final long jwtExpirationMs;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            SecretKey secretKey,
            @Value("${app.jwt-expiration-ms:86400000}") long jwtExpirationMs) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.secretKey = secretKey;
        this.jwtExpirationMs = jwtExpirationMs;
    }

    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.findByEmailIgnoreCase(normalizedEmail).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        User user = new User(
                normalizedEmail,
                request.name().trim(),
                passwordEncoder.encode(request.password()),
                User.Role.STUDENT);
        userRepository.save(user);

        return new AuthDtos.AuthResponse(generateToken(user), toSummary(user));
    }

    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        User user = userRepository
                .findByEmailIgnoreCase(normalizedEmail)
                .filter(found -> passwordEncoder.matches(request.password(), found.password))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        return new AuthDtos.AuthResponse(generateToken(user), toSummary(user));
    }

    public AuthDtos.UserSummary getProfile(String email) {
        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User profile not found."));
        return toSummary(user);
    }

    private String generateToken(User user) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .subject(user.email)
                .claim("role", user.role.name())
                .claim("name", user.name)
                .issuedAt(new Date(now))
                .expiration(new Date(now + jwtExpirationMs))
                .signWith(secretKey)
                .compact();
    }

    private AuthDtos.UserSummary toSummary(User user) {
        return new AuthDtos.UserSummary(user.id, user.email, user.name, user.role.name());
    }
}
