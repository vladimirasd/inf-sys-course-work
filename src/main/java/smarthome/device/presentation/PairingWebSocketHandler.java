package smarthome.device.presentation;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.jspecify.annotations.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.net.URI;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class PairingWebSocketHandler extends TextWebSocketHandler {
    private final Map<String, WebSocketSession> sessions = new ConcurrentHashMap<>();
    private final ObjectMapper mapper = new ObjectMapper();

    @Override
    public void afterConnectionEstablished(@NonNull WebSocketSession session) {
        String name = queryParam(session);
        if (name == null || name.isBlank()) {
            try {
                session.close(CloseStatus.BAD_DATA);
            } catch (Exception ignored) {}

            return;
        }

        sessions.put(name, session);
    }

    @Override
    public void afterConnectionClosed(@NonNull WebSocketSession session, @NonNull CloseStatus status) {
        sessions.values().removeIf(s -> s.getId().equals(session.getId()));
    }

    public void notifyUser(String username, String message) {
        var session = sessions.get(username);
        if (session == null || !session.isOpen()) {
            return;
        }

        try {
            String json = mapper.writeValueAsString(Map.of("message", message));
            session.sendMessage(new TextMessage(json));
        } catch (Exception ignored) { }
    }

    private String queryParam(WebSocketSession session) {
        URI uri = session.getUri();
        if (uri == null || uri.getQuery() == null) return null;
        for (String kv : uri.getQuery().split("&")) {
            String[] p = kv.split("=", 2);
            if (p.length == 2 && p[0].equals("name")) return p[1];
        }
        return null;
    }
}