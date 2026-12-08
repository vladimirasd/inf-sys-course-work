package smarthome.telemetry.infrastructure;

import jakarta.persistence.*;
import lombok.*;
import smarthome.scenario.infrastructure.entity.ScenarioJpaEntity;

@Entity
@Table(name = "scenario_logs")
@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
public class ScenarioLogJpaEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "scenario_id", nullable = false)
    private ScenarioJpaEntity scenario;

    @Column(name = "date_and_time", nullable = false)
    private Long timestamp;
}