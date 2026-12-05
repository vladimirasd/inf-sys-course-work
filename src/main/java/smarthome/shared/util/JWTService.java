package smarthome.shared.util;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JWTService {
    private static final String SECRET = System.getenv("JWT_SECRET");

    private static final long EXPIRATION_MS = 2 * 60 * 60 * 1000;

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
    }



    public String generateToken(String username) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + EXPIRATION_MS);

        return Jwts.builder().subject(username).issuedAt(now).expiration(expiry).signWith(getSigningKey()).compact();
    }

    public boolean validateToken(String token) {
        try {

            Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(token);
            return true;

        } catch (JwtException | IllegalArgumentException e) {

            return false;

        }
    }

    public String getUsernameFromToken(String token) {
        Claims claims = Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(token).getPayload();
        return claims.getSubject();
    }
}