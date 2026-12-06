package smarthome.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JWTService {
    private static final String SECRET = System.getenv("JWT_SECRET");
    private static final long EXPIRATION_MS = 2 * 60 * 60 * 1000;

    private SecretKey key;

    @PostConstruct
    private void init() {
        key = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
    }

    public String generateUserToken(String username) {
        return generateToken("USER", username);
    }

    public String generateSensorToken(String username, Long houseId, String topic) {
        return generateToken("SENSOR", username + "/" + houseId + "/sensors/" + topic);
    }

    public String generateActuatorToken(String username, Long houseId, String topic) {
        return generateToken("ACTUATOR", username + "/" + houseId + "/actuators/" + topic);
    }

    public String generateBackendToken() {
        return generateToken("BACKEND", "/");
    }

    private String generateToken(String type, String subject) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + EXPIRATION_MS);

        return Jwts.builder()
                .claim("type", type)
                .subject(subject)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(getSigningKey())
                .compact();
    }

    public boolean validateToken(String token) {
        try {
            return validateDeviceToken(token) || validateUserToken(token) || validateBackendToken(token);
        } catch (JwtException | IllegalArgumentException | NullPointerException e) {
            return false;
        }
    }

    public boolean validateDeviceToken(String token) {
        try {
            Claims claims = extractClaims(token);
            String type = claims.get("type", String.class);

            return (type.equals("SENSOR") || type.equals("ACTUATOR"))
                    && claims.getExpiration().after(new Date());
        } catch (JwtException | IllegalArgumentException | NullPointerException e) {
            return false;
        }
    }

    public boolean validateUserToken(String token) {
        try {
            Claims claims = extractClaims(token);
            String type = claims.get("type", String.class);

            return type.equals("USER") && claims.getExpiration().after(new Date());
        } catch (JwtException | IllegalArgumentException | NullPointerException e) {
            return false;
        }
    }

    public boolean validateBackendToken(String token) {
        try {
            Claims claims = extractClaims(token);
            String type = claims.get("type", String.class);

            return type.equals("BACKEND") && claims.getExpiration().after(new Date());
        } catch (JwtException | IllegalArgumentException | NullPointerException e) {
            return false;
        }
    }

    public String getUsernameFromToken(String token) {
        return extractClaims(token).getSubject();
    }

    public String getTypeFromToken(String token) {
        return extractClaims(token).get("type", String.class);
    }

    private SecretKey getSigningKey() {
        return key;
    }

    private Claims extractClaims(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (ExpiredJwtException e) {
            return e.getClaims();
        }
    }
}