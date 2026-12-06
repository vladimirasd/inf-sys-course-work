package smarthome.device.presentation.dto;

public record SensorDTO(Long id, String name, String mqttTopic, Long houseId, boolean online) {
}
