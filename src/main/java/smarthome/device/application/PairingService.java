package smarthome.device.application;

import org.springframework.transaction.annotation.Transactional;
import smarthome.device.domain.Actuator;
import smarthome.device.domain.Sensor;
import smarthome.device.infrastructure.ActuatorRepository;
import smarthome.device.infrastructure.SensorRepository;
import smarthome.websocket.WebSocketHandler;
import smarthome.house.infrastructure.HouseRepository;
import smarthome.security.JWTService;
import smarthome.shared.exception.ConstraintViolationException;
import smarthome.shared.exception.EntityNotFoundException;
import smarthome.user.infrastructure.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.*;

@Service
@RequiredArgsConstructor
public class PairingService {
    private final Map<String, PendingDevice> pending = new ConcurrentHashMap<>();

    private final UserRepository userRepository;
    private final JWTService jwtService;
    private final HouseRepository houseRepository;
    private final SensorRepository sensorRepository;
    private final ActuatorRepository actuatorRepository;
    private final WebSocketHandler wsHandler;

    public List<PendingDevice> list(String username) {
        return pending.values()
                .stream()
                .filter(v -> v.username().equals(username))
                .toList();
    }

    public String request(String username, String deviceType, String deviceName, String deviceTopic) {
        if (!"sensor".equals(deviceType) && !"actuator".equals(deviceType))
            throw new IllegalArgumentException("deviceType должен быть sensor или actuator");

        String id = UUID.randomUUID().toString();
        pending.put(id, new PendingDevice(id, username, deviceType, deviceName,
                deviceTopic, new CompletableFuture<>(), Instant.now()));
        wsHandler.notifyUser(username, "Pending device");

        return id;
    }

    public PairingResult wait(String pairingId, long timeoutSeconds) throws Exception {
        var p = pending.get(pairingId);
        if (p == null) {
            throw new IllegalArgumentException("Неизвестный pairingId");
        }

        try {
            return p.future().get(timeoutSeconds, TimeUnit.SECONDS);
        } catch (TimeoutException e) {
            return PairingResult.pending();
        }
    }

    @Transactional
    public void accept(String pairingId, String username, Long houseId) {
        var p = pending.remove(pairingId);
        if (p == null || !p.username().equals(username)) {
            throw new IllegalArgumentException("Неверный пользователь");
        }

        try {
            var user = userRepository.findByName(username)
                    .orElseThrow(() -> new EntityNotFoundException("Пользователь не найден: " + username));
            var house = houseRepository.findById(houseId)
                    .orElseThrow(() -> new EntityNotFoundException("Дом не найден: " + houseId));
            if (!house.isOwnedBy(user.getId()))
                throw new ConstraintViolationException("Дом не пренадлежит пользователю");

            String jwt = "sensor".equals(p.deviceType())
                    ? acceptSensor(p, username, houseId)
                    : acceptActuator(p, username, houseId);
            p.future().complete(PairingResult.accepted(jwtService.getUsernameFromToken(jwt), jwt));
        } catch (Exception e) {
            System.out.println(e.getMessage());
            p.future().completeExceptionally(e);
        }
    }

    private String acceptSensor(PendingDevice p, String username, Long houseId) {
        String jwt = jwtService.generateSensorToken(username, houseId, p.deviceTopic());
        Sensor sensor = sensorRepository.findByMqttTopicAndHouseId(p.deviceTopic(), houseId)
                .orElse(new Sensor(null, null, null, p.deviceTopic(), houseId));

        sensor.setName(p.deviceName());
        sensor.setJwt(jwt);

        sensorRepository.save(sensor);

        return jwt;
    }

    private String acceptActuator(PendingDevice p, String username, Long houseId) {
        String jwt = jwtService.generateActuatorToken(username, houseId, p.deviceTopic());
        Actuator actuator = actuatorRepository.findByMqttTopicAndHouseId(p.deviceTopic(), houseId)
                .orElse(new Actuator(null, null, null, p.deviceTopic(), houseId));

        actuator.setName(p.deviceName());
        actuator.setJwt(jwt);

        actuatorRepository.save(actuator);

        return jwt;
    }

    public void decline(String pairingId, String username) {
        var p = pending.remove(pairingId);
        if (p == null || !p.username().equals(username)) {
            throw new IllegalArgumentException("Неверный пользователь");
        }

        p.future().complete(PairingResult.declined());
    }
}