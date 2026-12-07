package smarthome.device.presentation.dto;

public record DeviceCreateDTO(String name, String mqttTopic, Long houseId) {
}
