package smarthome.device.application;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import smarthome.device.domain.Timer;
import smarthome.device.infrastructure.SensorRepository;
import smarthome.device.infrastructure.TimerRepository;
import smarthome.device.presentation.dto.DeviceDTO;
import smarthome.house.domain.House;
import smarthome.house.infrastructure.HouseRepository;
import smarthome.shared.exception.ConstraintViolationException;
import smarthome.shared.util.BaseService;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class TimerService extends BaseService<Timer> {
    private static final long TIMER_STEP = 10L;

    private final SensorRepository sensorRepository;
    private final TimerRepository timerRepository;
    private final HouseRepository houseRepository;
    private final DevicePublisher devicePublisher;

    @Override
    @Transactional(readOnly = true)
    public Optional<Timer> get(Long id, Long userId) {
        return timerRepository.findById(id)
                .filter(t -> isAccessibleToUser(t, userId));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Timer> list(Long userId) {
        List<House> houses = houseRepository.findAllByParentId(userId);
        return houses.stream()
                .flatMap(h -> timerRepository.findAllByHouseId(h.getId()).stream())
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Timer> listByHouseId(Long houseId, Long userId) {
        if (houseRepository.findById(houseId)
                .filter(h -> h.getUserId().equals(userId)).isEmpty()) {
            throw new ConstraintViolationException("Дом не принадлежит пользователю");
        }

        return timerRepository.findAllByHouseId(houseId);
    }

    @Override
    @Transactional
    public Timer create(Timer timer, Long userId) {
        if (houseRepository.findById(timer.getSensor().getHouseId())
                .filter(h -> h.getUserId().equals(userId)).isEmpty()) {
            throw new ConstraintViolationException("Дом не принадлежит пользователю");
        }
        if (timer.getUpdateInterval() == null || timer.getUpdateInterval() < 1) {
            throw new ConstraintViolationException("Минимальный шаг таймера — 1 секунда");
        }

        return timerRepository.save(timer);
    }

    @Override
    @Transactional
    public Timer update(Timer timer, Long userId) {
        var current = timerRepository.findById(timer.getSensor().getId());
        if (current.isEmpty() || !isAccessibleToUser(current.get(), userId)) {
            throw new ConstraintViolationException("Таймер не может быть обновлён");
        }

        return timerRepository.save(timer);
    }

    @Override
    @Transactional
    public void delete(Long id, Long userId) {
        var timer = timerRepository.findById(id);
        if (timer.isEmpty() || !isAccessibleToUser(timer.get(), userId)) {
            throw new ConstraintViolationException("Таймер не может быть удалён");
        }
        timerRepository.deleteById(id);
    }

    @Scheduled(fixedRate = 1000 * TIMER_STEP)
    @Transactional
    public void tick() {
        timerRepository.incrementAllSeconds(TIMER_STEP);

        List<Timer> due = timerRepository.findReachedDeadline();
        for (Timer t : due) {
            devicePublisher.publishSensor(t.getSensor().getId(), BigDecimal.valueOf(t.getSecondsPassed()));
        }

        sensorRepository.updateExpiredTimerSensorValues();
        timerRepository.updateAllDeadlines();
    }

    private boolean isAccessibleToUser(Timer timer, Long userId) {
        return houseRepository.findById(timer.getSensor().getHouseId())
                .filter(h -> h.getUserId().equals(userId))
                .isPresent();
    }
}