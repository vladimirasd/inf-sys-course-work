package smarthome.device.application;

import java.time.Instant;
import java.util.concurrent.CompletableFuture;

public record PendingDevice(
        String pairingId,
        String username,
        String deviceType,
        String deviceName,
        String deviceTopic,
        CompletableFuture<PairingResult> future,
        Instant createdAt) {
}
