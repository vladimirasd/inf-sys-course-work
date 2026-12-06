package smarthome.device.presentation.dto;

public record ActuatorDTO(Long id, String name, String mqttTopic, Long houseId, boolean online) {
}
