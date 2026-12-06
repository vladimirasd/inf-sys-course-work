package smarthome.device.infrastructure;

import org.springframework.stereotype.Component;
import smarthome.device.domain.Sensor;
import smarthome.shared.util.BaseRepository;
import smarthome.tag.domain.Tag;
import smarthome.tag.infrastructure.TagMapper;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class SensorRepository extends BaseRepository<Sensor, SensorJpaEntity, SensorMapper, SensorJpaRepository> {
    private final TagMapper tagMapper;

    public SensorRepository(SensorMapper mapper, SensorJpaRepository sensorJpaRepository,
                            TagMapper tagMapper) {
        super(mapper, sensorJpaRepository);

        this.tagMapper = tagMapper;
    }

    public Optional<Sensor> findByMqttTopicAndHouseId(String mqttTopic, Long houseId) {
        return jpaRepo.findByMqttTopicAndHouse_Id(mqttTopic, houseId).map(mapper::toDomain);
    }

    @Override
    public List<Sensor> findAllByParentId(Long houseId) {
        return jpaRepo.findAllByHouse_Id(houseId)
                .stream()
                .map(mapper::toDomain)
                .toList();
    }

    public Set<Tag> getTags(Long id) {
        var sensorOpt = jpaRepo.findById(id);
        if (sensorOpt.isEmpty()) {
            return Set.of();
        }
        SensorJpaEntity sensor = sensorOpt.get();

        return sensor.getTags()
                .stream()
                .map(tagMapper::toDomain)
                .collect(Collectors.toSet());
    }
}
