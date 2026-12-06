package smarthome.device.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import smarthome.device.domain.Actuator;
import smarthome.device.infrastructure.ActuatorRepository;
import smarthome.house.infrastructure.HouseRepository;
import smarthome.shared.exception.ConstraintViolationException;
import smarthome.tag.domain.Tag;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ActuatorService {
    private final ActuatorRepository repository;
    private final HouseRepository houseRepository;

    public Optional<Actuator> get(Long id, Long userId) {
        var actuator = repository.findById(id);
        return actuator.filter(s -> isAccessibleToUser(s, userId));
    }

    public List<Actuator> listByHouseId(Long houseId) {
        return repository.findAllByParentId(houseId);
    }

    public Set<Tag> getTags(Long id, Long userId) {
        var actuator = repository.findById(id);
        if (actuator.isEmpty() || !isAccessibleToUser(actuator.get(), userId)) {
            return Set.of();
        }

        return repository.getTags(id);
    }

    public void delete(Long id, Long userId) {
        var actuator = repository.findById(id);
        if (actuator.isEmpty() || !isAccessibleToUser(actuator.get(), userId)) {
            throw new ConstraintViolationException("Актуатор не может быть удален");
        }

        repository.deleteById(id);
    }

    private boolean isAccessibleToUser(Actuator actuator, Long userId) {
        var house = houseRepository.findById(actuator.getHouseId());
        return house.filter(value -> value.getUserId().equals(userId)).isPresent();
    }
}
