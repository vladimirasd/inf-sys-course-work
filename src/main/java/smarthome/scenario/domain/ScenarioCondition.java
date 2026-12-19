package smarthome.scenario.domain;

import java.util.ArrayList;
import java.util.List;

import lombok.*;


@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
@ToString
public class ScenarioCondition {

    private Long id;

    private String compiledExpression;

    private Scenario scenario;

    private List<ConditionSensor> conditionSensors = new ArrayList<>();
}