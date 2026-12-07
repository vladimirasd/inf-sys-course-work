package smarthome.device.domain;

import lombok.*;

@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "sensor")
public class Timer {
    private Sensor sensor;
    private Actuator resetActuator;
    private Long updateInterval;
    private Long secondsPassed;
    private Long deadline;

    public Long getId() {
        return getSensor().getId();
    }
}