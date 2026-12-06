package smarthome.telemetry.domain;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import smarthome.device.domain.Sensor;

import java.math.BigDecimal;

@Getter @Setter
@AllArgsConstructor
public class SensorLog {
    private Long id;
    private Sensor sensor;
    private Long timestamp;
    private BigDecimal value;
}
