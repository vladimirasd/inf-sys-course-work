package smarthome.scenario.domain;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import smarthome.tag.domain.Tag;

@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
public class ScenarioAction {

    private Long id;

    private String compiledExpression;

    private Scenario scenario;

    private List<ActionActuator> actionActuators = new ArrayList<>();
}