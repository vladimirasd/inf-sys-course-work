package smarthome.device.infrastructure;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Entity
@Table(name = "timers")
@Getter
@Setter
@ToString
public class TimerJpaEntity {
    @Id
    @Column(name = "sensor_id")
    private Long sensorId;

    @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @MapsId
    @JoinColumn(name = "sensor_id")
    private SensorJpaEntity sensor;

    @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "reset_actuator_id")
    private ActuatorJpaEntity resetActuator;

    @Column(name = "update_interval", nullable = false)
    private Long updateInterval;

    @Column(name = "seconds_passed", nullable = false)
    private Long secondsPassed;

    @Column(name = "deadline", nullable = false)
    private Long deadline;
}
