package smarthome.device.application;

public record PairingResult(String status, String topic, String jwt) {
    public static PairingResult accepted(String topic, String jwt) {
        return new PairingResult("ACCEPTED", topic, jwt);
    }

    public static PairingResult declined() {
        return new PairingResult("DECLINED", null, null);
    }

    public static PairingResult pending() {
        return new PairingResult("PENDING", null, null);
    }
}
