package smarthome.device.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import smarthome.device.domain.Actuator;
import smarthome.device.domain.Sensor;
import smarthome.device.infrastructure.SensorRepository;
import smarthome.house.infrastructure.HouseRepository;
import smarthome.security.JWTService;
import smarthome.shared.exception.ConstraintViolationException;
import smarthome.tag.domain.Tag;
import smarthome.user.domain.User;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class SensorService {
    private final SensorRepository repository;
    private final JWTService jwtService;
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

    public Sensor create(Sensor request, User user) {

        if (request.getHouseId() == null) {
            throw new ConstraintViolationException("Не указан дом (houseId)");
        }

        var houseOpt = houseRepository.findById(request.getHouseId());
        if (houseOpt.isEmpty()) {
            throw new ConstraintViolationException("Дом с id " + request.getHouseId() + " не найден");
        }
        if (!houseOpt.get().getUserId().equals(user.getId())){
            throw new ConstraintViolationException("Дом не принадлежит текущему пользователю");
        }

        Sensor sensor = new Sensor(
                null,
                request.getName(),
                null,
                null,
                request.getHouseId()
        );

        sensor.setStoresLog(request.isStoresLog());

        String mqttTopic = String.format("home/%d/actuator/%d", sensor.getHouseId(), 123);
        String generatedJwt = jwtService.generateActuatorToken(user.getUsername(), sensor.getHouseId(), mqttTopic);
        sensor.setJwt(generatedJwt);
        sensor.setMqttTopic(mqttTopic);

        Sensor saved = repository.save(sensor);

        mqttTopic = String.format("home/%d/actuator/%d", sensor.getHouseId(), saved.getId());
        
        generatedJwt = jwtService.generateActuatorToken(user.getUsername(), sensor.getHouseId(), mqttTopic);

        sensor.setJwt(generatedJwt);
        saved.setMqttTopic(mqttTopic);

        return repository.save(saved);
    }
}
