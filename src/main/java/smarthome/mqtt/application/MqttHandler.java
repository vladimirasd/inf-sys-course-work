package smarthome.mqtt.application;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.integration.annotation.ServiceActivator;
import org.springframework.integration.mqtt.support.MqttHeaders;
import org.springframework.messaging.Message;
import org.springframework.stereotype.Component;

@Component
public class MqttHandler {
    private final ObjectMapper mapper = new ObjectMapper();

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record SensorData(Long sensorId, Double value, Long timestamp) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record DeviceStatus(Long deviceId, String status, Long timestamp) {}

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
        String json = m.getPayload();

        try {
            if (topic.kind().equals("data")) {
                SensorData d = mapper.readValue(json, SensorData.class);
                System.out.println(d);
            } else if (topic.kind().equals("status")) {
                DeviceStatus s = mapper.readValue(json, DeviceStatus.class);
                System.out.println(s);
            }
        } catch (Exception ignored) { }
    }

    @ServiceActivator(inputChannel = "actuatorChannel")
    public void onActuator(Message<String> m) {
        System.out.println("======================= ACTUATOR INPUT");

        Topic topic = Topic.fromString((String) m.getHeaders().get(MqttHeaders.RECEIVED_TOPIC));
        if (!topic.kind().equals("status")) {
            return;
        }

        try {
            DeviceStatus s = mapper.readValue(m.getPayload(), DeviceStatus.class);
            System.out.println(s);
        } catch (Exception ignored) { }
    }
}