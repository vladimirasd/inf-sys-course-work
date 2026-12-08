package smarthome.device.infrastructure;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import smarthome.house.infrastructure.HouseJpaEntity;
import smarthome.tag.infrastructure.TagJpaEntity;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "sensors")
@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
@ToString
public class SensorJpaEntity {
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
            name = "sensor_tags",
            joinColumns = @JoinColumn(name = "sensor_id"),
            inverseJoinColumns = @JoinColumn(name = "tag_id")
    )
    private Set<TagJpaEntity> tags = new HashSet<>();

    @Column(nullable = false)
    private Boolean online;

    @Column(name = "val", precision = 19, scale = 4)
    private BigDecimal value;

    @Column(name = "stores_log", nullable = false)
    private Boolean storesLog;
}