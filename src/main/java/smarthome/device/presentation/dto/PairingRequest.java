package smarthome.device.presentation.dto;

public record PairingRequest(String username, String deviceType, String deviceName, String deviceTopic) {
}
