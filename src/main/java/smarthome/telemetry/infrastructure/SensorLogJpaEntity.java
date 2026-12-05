package smarthome.telemetry.infrastructure;

import smarthome.device.sensor.infrastructure.SensorJpaEntity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "sensor_logs")
@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
public class SensorLogJpaEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sensor_id", nullable = false)
    private SensorJpaEntity sensor;

    @Column(name = "date_and_time", nullable = false)
    private Long dateAndTime;

    @Column(name = "val", nullable = false, precision = 19, scale = 4)
    private BigDecimal value;
}