package smarthome.scenario.domain;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import smarthome.device.domain.Actuator;

@Getter @Setter
@NoArgsConstructor
public class ActionActuator {

    private Long id;

    private ScenarioAction action;

    private Actuator actuator;

    private Integer num;
}