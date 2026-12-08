package smarthome.scenario.infrastructure.entity;

import smarthome.device.infrastructure.SensorJpaEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "condition_sensors")
@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
public class ConditionSensorJpaEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "condition_id", nullable = false)
    private ScenarioConditionJpaEntity condition;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sensor_id", nullable = false)
    private SensorJpaEntity sensor;

    @Column(name = "num")
    private Integer num;
}