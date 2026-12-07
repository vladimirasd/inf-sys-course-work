package smarthome.device.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import smarthome.device.domain.Sensor;
import smarthome.device.infrastructure.SensorJpaRepository;
import smarthome.device.infrastructure.SensorRepository;
import smarthome.device.presentation.dto.SensorHistoryDto;
import smarthome.house.domain.House;
import smarthome.house.infrastructure.HouseRepository;
import smarthome.security.JWTService;
import smarthome.shared.exception.ConstraintViolationException;
import smarthome.shared.util.BaseService;
import smarthome.tag.domain.Tag;
import smarthome.device.presentation.dto.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import smarthome.user.domain.*;

@Service
@RequiredArgsConstructor
public class SensorService extends BaseService<Sensor> {
    private final SensorRepository repository;
    private final HouseRepository houseRepository;
    private final JWTService jwtService;
    private final SensorJpaRepository sensorJpaRepository;

    @Override
    @Transactional
    public Optional<Sensor> get(Long id, Long userId) {
        var sensor = repository.findById(id);
        return sensor.filter(s -> isAccessibleToUser(s, userId));
    }

    @Override
    @Transactional
    public List<Sensor> list(Long userId) {
        List<House> houses = houseRepository.findAllByParentId(userId);

        return houses.stream()
                .flatMap(h -> listByHouseId(h.getId()).stream())
                .toList();
    }

    @Transactional
    public List<Sensor> listByHouseId(Long houseId) {
        return repository.findAllByParentId(houseId);
    }

    @Transactional
    public Set<Tag> getTags(Long id, Long userId) {
        var sensor = repository.findById(id);
        if (sensor.isEmpty() || !isAccessibleToUser(sensor.get(), userId)) {
            return Set.of();
        }

        return repository.getTags(id);
    }

    @Transactional
    public void addTag(Long sensorId, Long tagId) {
        repository.addTag(sensorId, tagId);
    }

    @Transactional
    public void deleteTag(Long sensorId, Long tagId) {
        repository.deleteTag(sensorId, tagId);
    }

    @Override 
    @Transactional
    public Sensor create(Sensor sensor, Long userId) {

        return repository.save(sensor);
    }

    @Transactional
    public Sensor create(Sensor sensor, User user) {

        String cur_mqtt = "";
        String jwt = jwtService.generateSensorToken(user.getUsername(), sensor.getHouseId(), cur_mqtt);

        sensor.setJwt(jwt);
        sensor.setMqttTopic(cur_mqtt);

        Sensor saved = repository.save(sensor);

        if (sensor.getTags() != null && !sensor.getTags().isEmpty()) {
            saved.setTags(sensor.getTags());
        }
        
        return repository.save(saved); 
    }

    @Override
    @Transactional
    public Sensor update(Sensor sensor, Long userId) {
        Optional<Sensor> currSensor = repository.findById(sensor.getId());
        if (currSensor.isEmpty() || !isAccessibleToUser(currSensor.get(), userId)) {
            throw new ConstraintViolationException("Сенсор не может быть обновлен");
        }

        return repository.save(sensor);
    }

    @Override
    @Transactional
    public void delete(Long id, Long userId) {
        var sensor = repository.findById(id);
        if (sensor.isEmpty() || !isAccessibleToUser(sensor.get(), userId)) {
            throw new ConstraintViolationException("Сенсор не может быть удален");
        }

        repository.deleteById(id);
    }

    @Transactional
    public List<Sensor> filter(List<Long> tagIds, Long houseId, Long userId) {
        List<Sensor> all = houseId != null ? listByHouseId(houseId) : list(userId);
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

    private boolean isAccessibleToUser(Sensor sensor, Long userId) {
        var house = houseRepository.findById(sensor.getHouseId());
        return house.filter(value -> value.getUserId().equals(userId)).isPresent();
    }

    public List<SensorHistoryDto> getHistory(Long sensorId, Long userId, Long from, Long to) {
        return sensorJpaRepository.getSensorHistoryNative(sensorId, userId, from, to).stream()
            .map(row -> {
                Long recordTime = row[0] != null ? ((Number) row[0]).longValue() : null;

                BigDecimal value = row[1] != null 
                    ? new BigDecimal(row[1].toString()) 
                    : null;

                return new SensorHistoryDto(recordTime, value);
            })
            .toList();
    }
}
