package smarthome.scenario.infrastructure;

import smarthome.tag.infrastructure.TagJpaEntity;
import smarthome.telemetry.infrastructure.ScenarioLogJpaEntity;
import smarthome.user.infrastructure.UserJpaEntity;
import jakarta.persistence.*;
import lombok.*;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "scenarios")
@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
public class ScenarioJpaEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String descr;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserJpaEntity user;

    @OneToMany(mappedBy = "scenario", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<ScenarioConditionJpaEntity> conditions = new ArrayList<>();

    @OneToMany(mappedBy = "scenario", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<ScenarioActionJpaEntity> actions = new ArrayList<>();

    @OneToMany(mappedBy = "scenario", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<ScenarioLogJpaEntity> logs = new ArrayList<>();

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "scenario_tags",
            joinColumns = @JoinColumn(name = "scenario_id"),
            inverseJoinColumns = @JoinColumn(name = "tag_id")
    )
    private Set<TagJpaEntity> tags = new HashSet<>();

    public void validate() {
        if (conditions.isEmpty() || actions.isEmpty()) {
            throw new IllegalStateException(
                    "Сценарий должен содержать хотя бы одно условие и одно действие");
        }
    }

    public void addCondition(ScenarioConditionJpaEntity condition) {
        condition.setScenario(this);
        conditions.add(condition);
    }

    public void addAction(ScenarioActionJpaEntity action) {
        action.setScenario(this);
        actions.add(action);
    }
}