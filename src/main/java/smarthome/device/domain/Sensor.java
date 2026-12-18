package smarthome.device.domain;

import lombok.*;
import org.springframework.integration.annotation.Default;
import smarthome.house.domain.House;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import smarthome.tag.domain.Tag;

@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class Sensor {

    private Long id;

    private String name;

    private String jwt;

    private String mqttTopic;

    private Long houseId;

    private BigDecimal value;

    private Boolean storesLog;

    private Boolean online;


    private List<Tag> tags = new ArrayList<>();


    @Default
    public Sensor(Long id, String name, String jwt, String mqttTopic, Long houseId) {
        this.id = id;
        this.name = name;
        this.jwt = jwt;
        this.mqttTopic = mqttTopic;
        this.houseId = houseId;
        this.value = BigDecimal.ZERO;
        this.storesLog = true;
        this.online = false;
    }
}