package smarthome.mqtt.application;

import lombok.RequiredArgsConstructor;
import org.springframework.integration.annotation.ServiceActivator;
import org.springframework.integration.mqtt.support.MqttHeaders;
import org.springframework.messaging.Message;
import org.springframework.stereotype.Component;
import smarthome.device.domain.Actuator;
import smarthome.device.domain.Sensor;
import smarthome.device.infrastructure.ActuatorRepository;
import smarthome.device.infrastructure.SensorRepository;
import smarthome.device.infrastructure.TimerRepository;
import smarthome.scenario.application.ScenarioService;
import smarthome.scenario.infrastructure.ScenarioRepository;
import smarthome.telemetry.domain.SensorLog;
import smarthome.telemetry.infrastructure.SensorLogRepository;
import smarthome.user.infrastructure.UserRepository;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class MqttHandler {
    private final SensorRepository sensorRepository;
    private final ActuatorRepository actuatorRepository;
    private final TimerRepository timerRepository;

    private final SensorLogRepository sensorLogRepository;
    private final UserRepository userRepository;

    private final ScenarioRepository scenarioRepository;
    private final ScenarioService scenarioService;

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
    public void onSensor(Message<String> m) {
        System.out.println("======================= SENSOR INPUT");

        Topic topic = Topic.fromString((String) m.getHeaders().get(MqttHeaders.RECEIVED_TOPIC));
        try {
            System.out.println(m.getPayload());

            Optional<Sensor> sensor = sensorRepository.findByMqttTopicAndHouseId(topic.name(), topic.houseId());
            if (sensor.isEmpty()) {
                return;
            }

            if (topic.kind().equals("data")) {
                BigDecimal d = new BigDecimal(m.getPayload());

                sensor.get().setValue(d);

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
                    } catch (Exception ignored) { }
                }
            } else if (topic.kind().equals("status")) {
                String s = m.getPayload();
                sensor.get().setOnline(s.equals("ONLINE"));
            }
        } catch (Exception ignored) { }
    }

    @ServiceActivator(inputChannel = "actuatorChannel")
    public void onActuator(Message<String> m) {
        System.out.println("======================= ACTUATOR INPUT");

        Topic topic = Topic.fromString((String) m.getHeaders().get(MqttHeaders.RECEIVED_TOPIC));
        try {
            System.out.println(m.getPayload());

            Optional<Actuator> actuator = actuatorRepository.findByMqttTopicAndHouseId(topic.name(), topic.houseId());
            if (actuator.isEmpty()) {
                return;
            }

            if (topic.kind().equals("status")) {
                String s = m.getPayload();
                actuator.get().setOnline(s.equals("ONLINE"));
            } else if (topic.kind().equals("cmd")) {
                String s = m.getPayload();
                var timer = timerRepository.findByResetActuatorId(actuator.get().getId());

                if (timer.isPresent() && s.equals("reset")) {
                    timerRepository.resetTimer(timer.get().getId());

                    timer.get().getSensor().setValue(BigDecimal.ZERO);
                    sensorRepository.save(timer.get().getSensor());
                }
            }
        } catch (Exception ignored) { }
    }
}