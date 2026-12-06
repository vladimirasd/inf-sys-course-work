package smarthome.device.domain;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import smarthome.house.infrastructure.HouseJpaEntity;
import smarthome.tag.infrastructure.TagJpaEntity;
import jakarta.persistence.*;
import lombok.*;
import java.util.HashSet;
import java.util.Set;
import smarthome.tag.domain.Tag;
import smarthome.house.domain.House;

@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
public class Sensor {

    private Long id;

    private String name;

    private String jwt;

    private String mqttTopic;

    private House house;

    private Set<TagJpaEntity> tags = new HashSet<>();

    private String token;
}