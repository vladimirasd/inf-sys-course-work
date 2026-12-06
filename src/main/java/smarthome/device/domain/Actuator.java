package smarthome.device.domain;

import lombok.AllArgsConstructor;
import lombok.Getter;

@AllArgsConstructor
@Getter
public class Actuator {
    private final Long id;
    private final String name;
    private final String mqttTopic;
    private final Long houseId;
}
