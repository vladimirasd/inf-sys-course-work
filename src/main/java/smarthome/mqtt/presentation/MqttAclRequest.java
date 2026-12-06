package smarthome.mqtt.presentation;

public record MqttAclRequest(String topic, String clientid, Integer acc) {
}
