package smarthome.telemetry.domain;


import lombok.*;
import smarthome.scenario.infrastructure.ScenarioJpaEntity;
import smarthome.scenario.domain.Scenario;

@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
public class ScenarioLog{

    private Long id;

    private Scenario scenario;

    private Long dateAndTime;
}