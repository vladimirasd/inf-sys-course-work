package smarthome.scenario.domain;
import lombok.*;
import smarthome.device.domain.Actuator;

@Getter @Setter
@NoArgsConstructor
@ToString
public class ActionActuator {

    private Long id;

    private ScenarioAction action;

    private Actuator actuator;

    private Integer num;
}