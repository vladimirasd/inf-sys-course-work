package smarthome.scenario.infrastructure.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "scenario_conditions")
@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
public class ScenarioConditionJpaEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "compiled_expression", nullable = false, columnDefinition = "TEXT")
    private String compiledExpression;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "scenario_id", nullable = false)
    private ScenarioJpaEntity scenario;

    @OneToMany(mappedBy = "condition", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<ConditionSensorJpaEntity> conditionSensors = new ArrayList<>();
}