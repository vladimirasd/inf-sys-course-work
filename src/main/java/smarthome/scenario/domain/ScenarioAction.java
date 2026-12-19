package smarthome.scenario.domain;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import lombok.*;
import smarthome.tag.domain.Tag;

@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
@ToString
public class ScenarioAction {

    private Long id;

    private String compiledExpression;

    private Scenario scenario;

    private List<ActionActuator> actionActuators = new ArrayList<>();
}