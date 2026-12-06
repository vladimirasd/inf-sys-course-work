package smarthome.mqtt.presentation;

import lombok.AllArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import smarthome.security.JWTService;

import java.util.Map;

@RestController
@RequestMapping("/api/mqtt")
@AllArgsConstructor
public class MqttAuthController {
    private final JWTService jwtService;

    @PostMapping("/auth")
    public ResponseEntity<?> authenticate(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        System.out.println("======================= MQTT AUTH");

        String token = extractToken(authHeader);
        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("Ok", false, "Error", "Missing token"));
        }

        boolean isValid = jwtService.validateToken(token);

        if (isValid) {
            return ResponseEntity.ok(Map.of("ok", true));
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("ok", false));
        }
    }

    @PostMapping("/acl")
    public ResponseEntity<?> checkAcl(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader,
            @RequestBody(required = false) MqttAclRequest request) {
        System.out.println("======================= MQTT ACL");
        if (request != null) {
            System.out.println(request);
        }

        String token = extractToken(authHeader);
        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("Ok", false, "Error", "Missing token"));
        }

        if (!jwtService.validateDeviceToken(token) && !jwtService.validateBackendToken(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("Ok", false, "Error", "Invalid token"));
        }

        if (request == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("Ok", false, "Error", "Missing request body"));
        }

        if (jwtService.getTypeFromToken(token).equals("BACKEND")) {
            return ResponseEntity.ok(Map.of("Ok", true));
        }

        String username = jwtService.getUsernameFromToken(token);
        boolean isAllowed = request.topic().startsWith(username);

        System.out.println(username + " -- " + request.topic());
        System.out.println("=======================");

        if (isAllowed) {
            return ResponseEntity.ok(Map.of("Ok", true));
        } else {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("Ok", false, "Error", "Access denied"));
        }
    }

    private String extractToken(String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        return null;
    }
}