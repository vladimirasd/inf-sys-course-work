package smarthome.scenario.domain;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import smarthome.device.domain.Sensor;


@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
public class ConditionSensor {

    private Long id;

    private ScenarioCondition condition;

    private Sensor sensor;

    private Integer num;
}