package smarthome.device.infrastructure;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import smarthome.house.infrastructure.HouseJpaEntity;
import smarthome.tag.infrastructure.TagJpaEntity;
import jakarta.persistence.*;
import lombok.*;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "actuators")
@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
public class ActuatorJpaEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(length = 512)
    private String jwt;

    @Column(name = "mqtt_topic", nullable = false, columnDefinition = "TEXT")
    private String mqttTopic;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "house_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private HouseJpaEntity house;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "actuator_tags",
            joinColumns = @JoinColumn(name = "actuator_id"),
            inverseJoinColumns = @JoinColumn(name = "tag_id")
    )
    private Set<TagJpaEntity> tags = new HashSet<>();

    @Column(nullable = false, columnDefinition = "TEXT")
    private String token;
}