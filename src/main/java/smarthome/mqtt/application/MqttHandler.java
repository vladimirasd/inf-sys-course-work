package smarthome.mqtt.application;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.integration.annotation.ServiceActivator;
import org.springframework.integration.mqtt.support.MqttHeaders;
import org.springframework.messaging.Message;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.HtmlUtils;

import smarthome.device.domain.Actuator;
import smarthome.device.domain.Sensor;
import smarthome.device.infrastructure.ActuatorRepository;
import smarthome.device.infrastructure.SensorRepository;
import smarthome.device.infrastructure.TimerRepository;
import smarthome.scenario.application.ActuatorCommand;
import smarthome.scenario.application.ComputedActuatorCommand;
import smarthome.house.domain.House;
import smarthome.house.infrastructure.HouseRepository;
import smarthome.mail.infrastructure.EmailService;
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

    private final EmailService emailService;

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
                    
                    Optional<House> house = houseRepository.findById(actuator.get().getHouseId());

                    String houseName = house
                            .map(House::getName)   
                            .orElse("unknown");

                    String time = LocalDateTime.now()
                            .format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));

                    String notification = "NOTIFICATION: [" + time + "]\n"
                            + "HOUSE: " + houseName + "\n"
                            + args.cmd();

                    wsHandler.notifyUser(topic.username(), notification);


                    String safeHouseName = HtmlUtils.htmlEscape(houseName);
                    String safeMessage   = HtmlUtils.htmlEscape(args.cmd());

                    String html = """
                            <!DOCTYPE html>
                            <html lang="ru">
                            <head>
                                <meta charset="UTF-8">
                                <title>Уведомление</title>
                            </head>
                            <body style="margin:0; padding:0; background-color:#f4f5f7; font-family:Arial,Helvetica,sans-serif;">
                                <table role="presentation" width="100%%" cellpadding="0" cellspacing="0"
                                    style="background-color:#f4f5f7; padding:24px 0;">
                                    <tr>
                                        <td align="center">
                                            <table role="presentation" width="560" cellpadding="0" cellspacing="0"
                                                style="background-color:#ffffff; border-radius:8px; overflow:hidden;
                                                        box-shadow:0 1px 3px rgba(0,0,0,0.08);">
                                                <!-- Заголовок -->
                                                <tr>
                                                    <td style="background-color:#2d6cdf; padding:20px 24px;">
                                                        <h1 style="margin:0; font-size:18px; font-weight:600; color:#ffffff;">
                                                            Уведомление
                                                        </h1>
                                                    </td>
                                                </tr>
                                                <!-- Метаданные -->
                                                <tr>
                                                    <td style="padding:20px 24px 8px 24px;">
                                                        <p style="margin:0 0 6px 0; font-size:14px; color:#555555;">
                                                            <strong style="color:#222222;">Дом:</strong> %s
                                                        </p>
                                                        <p style="margin:0; font-size:14px; color:#555555;">
                                                            <strong style="color:#222222;">Время:</strong> %s
                                                        </p>
                                                    </td>
                                                </tr>
                                                <!-- Сообщение -->
                                                <tr>
                                                    <td style="padding:12px 24px 24px 24px;">
                                                        <div style="padding:16px; background-color:#f8f9fb;
                                                                    border-left:4px solid #2d6cdf; border-radius:4px;
                                                                    font-size:14px; color:#222222; line-height:1.5;
                                                                    white-space:pre-wrap;">%s</div>
                                                    </td>
                                                </tr>
                                            </table>
                                            <p style="margin:16px 0 0 0; font-size:12px; color:#999999;">
                                                Это автоматическое уведомление. Отвечать на него не нужно.
                                            </p>
                                        </td>
                                    </tr>
                                </table>
                            </body>
                            </html>
                            """.formatted(safeHouseName, time, safeMessage);

                    emailService.sendTestEmail(userRepository.findById(house.get().getUserId()).get().getEmail(), houseName, html);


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