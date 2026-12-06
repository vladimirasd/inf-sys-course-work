package smarthome.device.domain;

import lombok.*;
import smarthome.house.domain.House;

@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
public class Actuator{

    private Long id;

    private String name;

    private String jwt;

    private String mqttTopic;

    private House house;

    private String token;
}