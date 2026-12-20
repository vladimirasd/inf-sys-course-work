package smarthome.mqtt.application;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.integration.annotation.ServiceActivator;
import org.springframework.integration.mqtt.support.MqttHeaders;
import org.springframework.messaging.Message;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import smarthome.device.domain.Actuator;
import smarthome.device.domain.Sensor;
import smarthome.device.infrastructure.ActuatorRepository;
import smarthome.device.infrastructure.SensorRepository;
import smarthome.device.infrastructure.TimerRepository;
import smarthome.scenario.application.ActuatorCommand;
import smarthome.scenario.application.ComputedActuatorCommand;
import smarthome.house.domain.House;
import smarthome.house.infrastructure.HouseRepository;
import smarthome.scenario.application.ScenarioService;
import smarthome.scenario.infrastructure.ScenarioRepository;
import smarthome.shared.exception.EntityNotFoundException;
import smarthome.telemetry.domain.SensorLog;
import smarthome.telemetry.infrastructure.SensorLogRepository;
import smarthome.user.infrastructure.UserRepository;
import smarthome.websocket.WebSocketHandler;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class MqttHandler {
    private final ObjectMapper mapper = new ObjectMapper();

    private final SensorRepository sensorRepository;
    private final ActuatorRepository actuatorRepository;
    private final TimerRepository timerRepository;

    private final SensorLogRepository sensorLogRepository;
    private final UserRepository userRepository;

    private final ScenarioRepository scenarioRepository;
    private final ScenarioService scenarioService;

    private final WebSocketHandler wsHandler;
    private final HouseRepository houseRepository;

    public record Topic(String username, Long houseId, String deviceType, String name, String kind) {
        public static Topic fromString(String mqtt_topic) {
            if (mqtt_topic == null) {
                throw new NullPointerException("MQTT topic не может быть null");
            }

            String[] p = mqtt_topic.split("/");
            return new Topic(p[0], Long.parseLong(p[1]), p[2], p[3], p[4]);
        }
    }

    @ServiceActivator(inputChannel = "sensorChannel")
    @Transactional
    public void onSensor(Message<String> m) {
        Topic topic = Topic.fromString((String) m.getHeaders().get(MqttHeaders.RECEIVED_TOPIC));
        try {
            System.out.println("PAYLOAD: " + m.getPayload());
            Optional<Sensor> sensor = sensorRepository.findByMqttTopicAndHouseId(topic.name(), topic.houseId());
            if (sensor.isEmpty()) {
                throw new EntityNotFoundException("Сенсор не найден");
            }

            if (topic.kind().equals("data")) {
                BigDecimal d = new BigDecimal(m.getPayload());
                sensor.get().setValue(d);
                sensorRepository.save(sensor.get());

                System.out.println("DATA: " + m.getPayload() + " -> " + d);

                if (sensor.get().getStoresLog()) {
                    sensorLogRepository.save(new SensorLog(null, sensor.get(), Instant.now().toEpochMilli(), d));
                }

                var user = userRepository.findByName(topic.username());
                if (user.isEmpty()) {
                    return;
                }

                var scenarios = scenarioRepository.findAll();
                for (var scenario : scenarios) {
                    try {
                        if (scenarioService.canTriggerScenario(scenario.getId(),
                                sensor.get().getId(), user.get().getId())) {
                            scenarioService.executeScenario(scenario.getId(), user.get().getId());
                        }
                    } catch (Exception e) {
                        System.out.println(e.getMessage());
                    }
                }
            } else if (topic.kind().equals("status")) {
                String s = m.getPayload();
                System.out.println("STATUS: " + m.getPayload() + " -> " + s);
                sensor.get().setOnline(s.equals("ONLINE"));
                sensorRepository.save(sensor.get());
            }
        } catch (Exception e) {
            System.out.println(e.getMessage());
        }
    }

    @ServiceActivator(inputChannel = "actuatorChannel")
    @Transactional
    public void onActuator(Message<String> m) {
        Topic topic = Topic.fromString((String) m.getHeaders().get(MqttHeaders.RECEIVED_TOPIC));
        try {
            Optional<Actuator> actuator = actuatorRepository.findByMqttTopicAndHouseId(topic.name(), topic.houseId());
            if (actuator.isEmpty()) {
                return;
            }

            if (topic.kind().equals("status")) {
                String s = m.getPayload();
                actuator.get().setOnline(s.equals("ONLINE"));
            } else if (topic.kind().equals("cmd")) {
                String s = m.getPayload();
                ComputedActuatorCommand args = mapper.readValue(s, ComputedActuatorCommand.class);

                if (topic.name().startsWith("notifier-")) {
                String houseName = houseRepository.findById(actuator.get().getHouseId())
                        .map(House::getName)
                        .orElse("unknown");

                String time = LocalDateTime.now()
                        .format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));

                String notification = "NOTIFICATION: [" + time + "]\n"
                        + "HOUSE: " + houseName + "\n"
                        + s;
                    wsHandler.notifyUser(topic.username(), notification);
                    return;
                }

                var timer = timerRepository.findByResetActuatorId(actuator.get().getId());

                if (timer.isPresent() && args.cmd().equals("reset")) {
                    timerRepository.resetTimer(timer.get().getId());

                    timer.get().getSensor().setValue(BigDecimal.ZERO);
                    sensorRepository.save(timer.get().getSensor());
                }
            }
        } catch (Exception e) {
            System.out.println(e.getMessage());
        }
    }
}