package smarthome.device.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import smarthome.device.infrastructure.ActuatorRepository;
import smarthome.device.infrastructure.SensorRepository;
import smarthome.house.infrastructure.HouseRepository;
import smarthome.mqtt.application.MqttExecutor;
import smarthome.user.infrastructure.UserRepository;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
public class DevicePublisher {
    private final MqttExecutor mqttExecutor;

    private final UserRepository userRepository;
    private final HouseRepository houseRepository;

    private final ActuatorRepository actuatorRepository;
    private final SensorRepository sensorRepository;

    public void publishActuator(Long actuatorId, String payload) {
        var actuator = actuatorRepository.findById(actuatorId);
        if (actuator.isEmpty()) {
            return;
        }

        var house = houseRepository.findById(actuator.get().getHouseId());
        if (house.isEmpty()) {
            return;
        }

        var user = userRepository.findById(house.get().getUserId());
        if (user.isEmpty()) {
            return;
        }

        mqttExecutor.sendActuator(user.get().getUsername(),
                house.get().getId(), actuator.get().getMqttTopic(), payload);
    }

    public void publishSensor(Long sensorId, BigDecimal data) {
        var sensor = sensorRepository.findById(sensorId);
        if (sensor.isEmpty()) {
            return;
        }

        var house = houseRepository.findById(sensor.get().getHouseId());
        if (house.isEmpty()) {
            return;
        }

        var user = userRepository.findById(house.get().getUserId());
        if (user.isEmpty()) {
            return;
        }

        mqttExecutor.sendSensor(user.get().getUsername(),
                house.get().getId(), sensor.get().getMqttTopic(), data);
    }
}
