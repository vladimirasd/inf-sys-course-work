package smarthome.scenario.infrastructure;

import smarthome.device.actuator.infrastructure.ActuatorJpaEntity;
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

    /** Позиция актуатора в выражении, например actuators[1] -> num = 1. */
    @Column(name = "num")
    private Integer num;
}