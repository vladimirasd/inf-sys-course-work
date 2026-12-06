package smarthome.device.domain;

import lombok.*;
import smarthome.house.domain.House;

@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class Actuator{

    private Long id;

    private String name;

    private String jwt;

    private String mqttTopic;

    private Long houseId;
}