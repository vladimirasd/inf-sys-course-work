package smarthome.scenario.infrastructure.entity;

import smarthome.device.infrastructure.ActuatorJpaEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "action_actuators")
@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
public class ActionActuatorJpaEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "action_id", nullable = false)
    private ScenarioActionJpaEntity action;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "actuator_id", nullable = false)
    private ActuatorJpaEntity actuator;

    @Column(name = "num")
    private Integer num;
}