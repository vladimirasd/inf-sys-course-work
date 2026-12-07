package smarthome.device.infrastructure;

import org.springframework.stereotype.Component;
import smarthome.device.domain.Sensor;
import smarthome.shared.exception.EntityNotFoundException;
import smarthome.shared.util.BaseRepository;
import smarthome.tag.domain.Tag;
import smarthome.tag.infrastructure.TagJpaRepository;
import smarthome.tag.infrastructure.TagMapper;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class SensorRepository extends BaseRepository<Sensor, SensorJpaEntity, SensorMapper, SensorJpaRepository> {
    private final TagMapper tagMapper;
    private final TagJpaRepository tagJpaRepository;

    public SensorRepository(SensorMapper mapper, SensorJpaRepository sensorJpaRepository,
                            TagMapper tagMapper, TagJpaRepository tagJpaRepository) {
        super(mapper, sensorJpaRepository);

        this.tagMapper = tagMapper;
        this.tagJpaRepository = tagJpaRepository;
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
            throw new EntityNotFoundException("Сенсор не найден");
        }
        SensorJpaEntity sensor = sensorOpt.get();

        return sensor.getTags()
                .stream()
                .map(tagMapper::toDomain)
                .collect(Collectors.toSet());
    }

    public void addTag(Long id, Long tagId) {
        var sensorOpt = jpaRepo.findById(id);
        if (sensorOpt.isEmpty()) {
            throw new EntityNotFoundException("Актуатор не найден");
        }
        SensorJpaEntity sensor = sensorOpt.get();

        if (sensor.getTags().stream().anyMatch(t -> t.getId().equals(tagId))) {
            return;
        }

        sensor.getTags().add(tagJpaRepository.getReferenceById(tagId));
        jpaRepo.save(sensor);
    }

    public void deleteTag(Long id, Long tagId) {
        var sensorOpt = jpaRepo.findById(id);
        if (sensorOpt.isEmpty()) {
            throw new EntityNotFoundException("Актуатор не найден");
        }
        SensorJpaEntity sensor = sensorOpt.get();

        sensor.getTags().removeIf(tag -> tag.getId().equals(tagId));
        jpaRepo.save(sensor);
    }

    public void updateExpiredTimerSensorValues() {
        jpaRepo.updateExpiredTimerSensorValues();
    }
}
