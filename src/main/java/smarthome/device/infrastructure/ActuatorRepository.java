package smarthome.device.infrastructure;

import org.springframework.stereotype.Component;
import smarthome.device.domain.Actuator;
import smarthome.device.domain.Sensor;
import smarthome.shared.exception.EntityNotFoundException;
import smarthome.shared.util.BaseRepository;
import smarthome.tag.domain.Tag;
import smarthome.tag.infrastructure.TagJpaRepository;
import smarthome.tag.infrastructure.TagMapper;
import smarthome.tag.infrastructure.TagRepository;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class ActuatorRepository extends BaseRepository<Actuator, ActuatorJpaEntity, ActuatorMapper, ActuatorJpaRepository> {
    private final TagMapper tagMapper;
    private final TagJpaRepository tagJpaRepository;

    public ActuatorRepository(ActuatorMapper mapper, ActuatorJpaRepository jpaRepository,
                              TagMapper tagMapper, TagJpaRepository tagJpaRepository) {
        super(mapper, jpaRepository);

        this.tagMapper = tagMapper;
        this.tagJpaRepository = tagJpaRepository;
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
            throw new EntityNotFoundException("Актуатор не найден");
        }
        ActuatorJpaEntity actuator = actuatorOpt.get();

        return actuator.getTags()
                .stream()
                .map(tagMapper::toDomain)
                .collect(Collectors.toSet());
    }

    public void addTag(Long id, Long tagId) {
        var actuatorOpt = jpaRepo.findById(id);
        if (actuatorOpt.isEmpty()) {
            throw new EntityNotFoundException("Актуатор не найден");
        }
        ActuatorJpaEntity actuator = actuatorOpt.get();

        if (actuator.getTags().stream().anyMatch(t -> t.getId().equals(tagId))) {
            return;
        }

        actuator.getTags().add(tagJpaRepository.getReferenceById(tagId));
        jpaRepo.save(actuator);
    }

    public void deleteTag(Long id, Long tagId) {
        var actuatorOpt = jpaRepo.findById(id);
        if (actuatorOpt.isEmpty()) {
            throw new EntityNotFoundException("Актуатор не найден");
        }
        ActuatorJpaEntity actuator = actuatorOpt.get();

        actuator.getTags().removeIf(tag -> tag.getId().equals(tagId));
        jpaRepo.save(actuator);
    }
}
