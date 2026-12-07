package smarthome.device.presentation.dto;

public record DeviceDTO(Long id, String name, String mqttTopic, Long houseId, boolean online) {
}
