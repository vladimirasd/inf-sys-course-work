package smarthome.scenario.domain;
import lombok.*;
import smarthome.device.domain.Sensor;


@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
@ToString
public class ConditionSensor {

    private Long id;

    private ScenarioCondition condition;

    private Sensor sensor;

    private Integer num;
}