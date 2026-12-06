package smarthome.device.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import smarthome.device.domain.Sensor;
import smarthome.device.infrastructure.SensorRepository;
import smarthome.house.infrastructure.HouseRepository;
import smarthome.shared.exception.ConstraintViolationException;
import smarthome.tag.domain.Tag;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class SensorService {
    private final SensorRepository repository;
    private final HouseRepository houseRepository;

    public Optional<Sensor> get(Long id, Long userId) {
        var sensor = repository.findById(id);
        return sensor.filter(s -> isAccessibleToUser(s, userId));
    }

    public List<Sensor> listByHouseId(Long houseId) {
        return repository.findAllByParentId(houseId);
    }

    public Set<Tag> getTags(Long id, Long userId) {
        var sensor = repository.findById(id);
        if (sensor.isEmpty() || !isAccessibleToUser(sensor.get(), userId)) {
            return Set.of();
        }

        return repository.getTags(id);
    }

    public void delete(Long id, Long userId) {
        var sensor = repository.findById(id);
        if (sensor.isEmpty() || !isAccessibleToUser(sensor.get(), userId)) {
            throw new ConstraintViolationException("Сенсор не может быть удален");
        }

        repository.deleteById(id);
    }

    private boolean isAccessibleToUser(Sensor sensor, Long userId) {
        var house = houseRepository.findById(sensor.getHouseId());
        return house.filter(value -> value.getUserId().equals(userId)).isPresent();
    }
}
