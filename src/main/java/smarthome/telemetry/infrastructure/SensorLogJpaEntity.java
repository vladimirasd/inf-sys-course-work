package smarthome.telemetry.infrastructure;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import smarthome.device.infrastructure.SensorJpaEntity;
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
    @OnDelete(action = OnDeleteAction.CASCADE)
    private SensorJpaEntity sensor;

    @Column(name = "date_and_time", nullable = false)
    private Long dateAndTime;

    @Column(name = "val", nullable = false, precision = 19, scale = 4)
    private BigDecimal value;
}