package smarthome.scenario.domain;

import java.util.ArrayList;
import java.util.List;


import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")

public class ScenarioCondition {

    private Long id;

    private String compiledExpression;

    private Scenario scenario;

    private List<ConditionSensor> conditionSensors = new ArrayList<>();
}