package smarthome.mqtt.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import smarthome.mqtt.infrastructure.MqttGateway;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class MqttExecutor {
    private final MqttGateway gateway;

    public void sendActuator(String username, Long houseId, String actuatorName, String payload) {
        String topic = username + "/" + houseId + "/actuators/" + actuatorName + "/cmd";
        gateway.send(topic, 1, payload);
    }

    public void sendSensor(String username, Long houseId, String sensorName, BigDecimal data) {
        String topic = username + "/" + houseId + "/sensors/" + sensorName + "/data";
        gateway.send(topic, 1, data.toString());
    }
}
