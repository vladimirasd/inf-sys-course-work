package smarthome.device.application;

import lombok.RequiredArgsConstructor;
import lombok.extern.java.Log;

import org.springframework.stereotype.Service;
import smarthome.device.domain.Actuator;
import smarthome.device.domain.Sensor;
import smarthome.device.infrastructure.ActuatorRepository;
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
public class ActuatorService {
    private final ActuatorRepository repository;
    private final HouseRepository houseRepository;
    private final JWTService jwtService;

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

    public Actuator create(Actuator request, User user) {

        if (request.getHouseId() == null) {
            throw new ConstraintViolationException("Не указан дом (houseId)");
        }

        var houseOpt = houseRepository.findById(request.getHouseId());
        if (houseOpt.isEmpty()) {
            throw new ConstraintViolationException("Дом с id " + request.getHouseId() + " не найден");
        }
        if (!houseOpt.get().getUserId().equals(user.getId())) {
            throw new ConstraintViolationException("Дом не принадлежит текущему пользователю");
        }

        Actuator actuator = new Actuator(
                null,
                request.getName(),
                null,
                null,
                request.getHouseId()
        );

        String mqttTopic = String.format("home/%d/actuator/%d", actuator.getHouseId(), 123);
        String generatedJwt = jwtService.generateActuatorToken(user.getUsername(), actuator.getHouseId(), mqttTopic);
        actuator.setJwt(generatedJwt);
        actuator.setMqttTopic(mqttTopic);

        Actuator saved = repository.save(actuator);

        mqttTopic = String.format("home/%d/actuator/%d", actuator.getHouseId(), saved.getId());
        
        generatedJwt = jwtService.generateActuatorToken(user.getUsername(), actuator.getHouseId(), mqttTopic);

        actuator.setJwt(generatedJwt);
        saved.setMqttTopic(mqttTopic);

        return repository.save(saved);
    }
}
