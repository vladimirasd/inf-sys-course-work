package smarthome.device.infrastructure;

import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import smarthome.device.domain.Actuator;
import smarthome.device.domain.Sensor;
import smarthome.device.domain.Timer;

import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class TimerRepository {
    private final TimerJpaRepository jpaRepo;
    private final SensorRepository sensorRepository;
    private final ActuatorRepository actuatorRepository;
    private final TimerMapper mapper;

    public Timer save(Timer timer) {
        TimerJpaEntity entity = jpaRepo.save(mapper.toJpaEntity(timer));
        jpaRepo.flush();

        return mapper.toDomain(entity);
    }

    public Optional<Timer> findById(Long id) {
        return jpaRepo.findById(id).map(mapper::toDomain);
    }

    public List<Timer> findAllByHouseId(Long houseId) {
        List<Long> sensorIds = sensorRepository.findAllByParentId(houseId).stream()
                .map(Sensor::getId)
                .toList();

        if (sensorIds.isEmpty()) {
            return List.of();
        }

        return jpaRepo.findAllBySensorIds(sensorIds).stream()
                .map(mapper::toDomain)
                .toList();
    }

    public void deleteById(Long id) {
        Optional<TimerJpaEntity> timer = jpaRepo.findById(id);
        if (timer.isEmpty()) {
            return;
        }

        Long actuatorId = timer.get().getResetActuator().getId();

        jpaRepo.deleteById(id);
        sensorRepository.deleteById(id);
        actuatorRepository.deleteById(actuatorId);
    }

    public Optional<Timer> findByResetActuatorId(Long resetActuatorId) {
        return jpaRepo.findByResetActuator_Id(resetActuatorId).map(mapper::toDomain);
    }

    public void incrementAllSeconds(Long incSize) {
        jpaRepo.incrementSecondsPassed(incSize);
    }

    public List<Timer> findReachedDeadline() {
        return jpaRepo.findTimersReachedDeadline().stream()
                .map(mapper::toDomain)
                .toList();
    }

    public void updateAllDeadlines() {
        jpaRepo.updateDeadline();
    }

    public void resetTimer(Long timerId) {
        jpaRepo.resetTimer(timerId);
    }
}