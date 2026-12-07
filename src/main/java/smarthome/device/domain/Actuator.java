package smarthome.device.domain;

import lombok.*;
import org.springframework.integration.annotation.Default;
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

    private boolean online;

    @Default
    public Actuator(Long id, String name, String jwt, String mqttTopic, Long houseId) {
        this.id = id;
        this.name = name;
        this.jwt = jwt;
        this.mqttTopic = mqttTopic;
        this.houseId = houseId;
        this.online = true;
    }
}