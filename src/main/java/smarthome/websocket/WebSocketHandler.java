package smarthome.websocket;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.jspecify.annotations.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class WebSocketHandler extends TextWebSocketHandler {
    private final Map<String, WebSocketSession> sessions = new ConcurrentHashMap<>();
    private final ObjectMapper mapper = new ObjectMapper();

    @Override
    public void afterConnectionEstablished(@NonNull WebSocketSession session) {
        // ⚡ Берем username из атрибутов, которые заполнил Interceptor
        String username = (String) session.getAttributes().get("username");
        
        if (username == null || username.isBlank()) {
            try { session.close(CloseStatus.BAD_DATA); } catch (Exception ignored) {}
            return;
        }

        sessions.put(username, session);
        System.out.println("WebSocket connected for user: " + username);
    }

    @Override
    public void afterConnectionClosed(@NonNull WebSocketSession session, @NonNull CloseStatus status) {
        String username = (String) session.getAttributes().get("username");
        if (username != null) {
            sessions.remove(username);
            System.out.println("WebSocket disconnected for user: " + username);
        }
    }

    public void notifyUser(String username, String message) {
        var session = sessions.get(username);
        if (session == null || !session.isOpen()) {
            System.err.println("NOTIFY USER: " + username + " (user not connected)");
            return;
        }

        try {
            session.sendMessage(new TextMessage(message));
            System.out.println("NOTIFIED USER: " + username + " MSG: " + message);
        } catch (Exception e) {
            System.err.println("Failed to send to " + username + ": " + e.getMessage());
        }
    }
}