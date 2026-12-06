package smarthome.device.infrastructure;

import org.springframework.stereotype.Component;
import smarthome.device.domain.Actuator;
import smarthome.device.domain.Sensor;
import smarthome.shared.util.BaseRepository;
import smarthome.tag.domain.Tag;
import smarthome.tag.infrastructure.TagMapper;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class ActuatorRepository extends BaseRepository<Actuator, ActuatorJpaEntity, ActuatorMapper, ActuatorJpaRepository> {
    private final TagMapper tagMapper;

    public ActuatorRepository(ActuatorMapper mapper, ActuatorJpaRepository jpaRepository,
                            TagMapper tagMapper) {
        super(mapper, jpaRepository);

        this.tagMapper = tagMapper;
    }

    public Optional<Actuator> findByMqttTopicAndHouseId(String mqttTopic, Long houseId) {
        return jpaRepo.findByMqttTopicAndHouse_Id(mqttTopic, houseId).map(mapper::toDomain);
    }

    @Override
    public List<Actuator> findAllByParentId(Long houseId) {
        return jpaRepo.findAllByHouse_Id(houseId)
                .stream()
                .map(mapper::toDomain)
                .toList();
    }

    public Set<Tag> getTags(Long id) {
        var actuatorOpt = jpaRepo.findById(id);
        if (actuatorOpt.isEmpty()) {
            return Set.of();
        }
        ActuatorJpaEntity actuator = actuatorOpt.get();

        return actuator.getTags()
                .stream()
                .map(tagMapper::toDomain)
                .collect(Collectors.toSet());
    }
}
