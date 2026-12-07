package smarthome.device.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import smarthome.device.domain.Actuator;
import smarthome.device.domain.Sensor;
import smarthome.device.infrastructure.ActuatorRepository;
import smarthome.house.domain.House;
import smarthome.house.infrastructure.HouseRepository;
import smarthome.security.JWTService;
import smarthome.shared.exception.ConstraintViolationException;
import smarthome.shared.util.BaseService;
import smarthome.tag.domain.Tag;
import smarthome.tag.infrastructure.TagRepository;
import smarthome.user.domain.*;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ActuatorService extends BaseService<Actuator> {
    private final ActuatorRepository repository;
    private final HouseRepository houseRepository;
    private final JWTService jwtService;

    @Override
    @Transactional
    public Optional<Actuator> get(Long id, Long userId) {
        var actuator = repository.findById(id);
        return actuator.filter(s -> isAccessibleToUser(s, userId));
    }

    @Override
    @Transactional
    public List<Actuator> list(Long userId) {
        List<House> houses = houseRepository.findAllByParentId(userId);

        return houses.stream()
                .flatMap(h -> listByHouseId(h.getId()).stream())
                .toList();
    }

    @Transactional
    public List<Actuator> listByHouseId(Long houseId) {
        return repository.findAllByParentId(houseId);
    }

    @Transactional
    public Set<Tag> getTags(Long id, Long userId) {
        var actuator = repository.findById(id);
        if (actuator.isEmpty() || !isAccessibleToUser(actuator.get(), userId)) {
            return Set.of();
        }

        return repository.getTags(id);
    }

    @Transactional
    public void addTag(Long actuatorId, Long tagId) {
        repository.addTag(actuatorId, tagId);
    }

    @Transactional
    public void deleteTag(Long actuatorId, Long tagId) {
        repository.deleteTag(actuatorId, tagId);
    }

    @Override 
    @Transactional
    public Actuator create(Actuator actuator, Long userId) {

        return repository.save(actuator);
    }

    @Transactional
    public Actuator create(Actuator actuator, User user) {

        String cur_mqtt = "";
        String jwt = jwtService.generateActuatorToken(user.getUsername(), actuator.getHouseId(), cur_mqtt);

        actuator.setJwt(jwt);
        actuator.setMqttTopic(cur_mqtt);

        Actuator saved = repository.save(actuator);

        if (actuator.getTags() != null && !actuator.getTags().isEmpty()) {
            saved.setTags(actuator.getTags());
        }
        
        return repository.save(saved); 
    }

    @Override
    @Transactional
    public Actuator update(Actuator actuator, Long userId) {
        Optional<Actuator> currActuator = repository.findById(actuator.getId());
        if (currActuator.isEmpty() || !isAccessibleToUser(currActuator.get(), userId)) {
            throw new ConstraintViolationException("Актуатор не может быть обновлен");
        }

        return repository.save(actuator);
    }

    @Override
    @Transactional
    public void delete(Long id, Long userId) {
        var actuator = repository.findById(id);
        if (actuator.isEmpty() || !isAccessibleToUser(actuator.get(), userId)) {
            throw new ConstraintViolationException("Актуатор не может быть удален");
        }

        repository.deleteById(id);
    }

    @Transactional
    public List<Actuator> filter(List<Long> tagIds, Long houseId, Long userId) {
        List<Actuator> all = houseId != null ? listByHouseId(houseId) : list(userId);
        Set<Long> wantedTags = (tagIds == null || tagIds.isEmpty())
                ? Set.of()
                : new HashSet<>(tagIds);

        return all.stream()
                .filter(a -> houseId == null || houseId.equals(a.getHouseId()))
                .filter(a -> wantedTags.isEmpty() || getTags(a.getId(), userId).stream()
                        .map(Tag::getId)
                        .anyMatch(wantedTags::contains))
                .toList();
    }

    private boolean isAccessibleToUser(Actuator actuator, Long userId) {
        var house = houseRepository.findById(actuator.getHouseId());
        return house.filter(value -> value.getUserId().equals(userId)).isPresent();
    }
}
