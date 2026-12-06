package smarthome.mqtt.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import smarthome.mqtt.infrastructure.MqttGateway;

@Service
@RequiredArgsConstructor
public class MqttExecutor {
    private final MqttGateway gateway;

    public void send(String username, Long houseId, String actuatorName, String payload) {
        String topic = username + "/" + houseId + "/actuators/" + actuatorName + "/cmd";
        gateway.send(topic, 1, payload);
    }
}
