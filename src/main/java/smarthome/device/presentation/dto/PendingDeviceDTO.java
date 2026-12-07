package smarthome.device.presentation.dto;

import java.time.Instant;

public record PendingDeviceDTO(
        String pairingId,
        String username,
        String deviceType,
        String deviceName,
        String deviceTopic,
        Instant createdAt) {
}
