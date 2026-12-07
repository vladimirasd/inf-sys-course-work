package smarthome.device.presentation.dto;

public record TimerCreateDTO(String name, String mqttTopic, Long houseId, Long updateInterval) {
}
