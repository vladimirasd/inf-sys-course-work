package smarthome.house.application;

import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import smarthome.device.application.TimerService;
import smarthome.device.domain.Actuator;
import smarthome.device.domain.Timer;
import smarthome.device.infrastructure.ActuatorRepository;
import smarthome.device.presentation.dto.TimerCreateDTO;
import smarthome.device.presentation.mapper.TimerDtoMapper;
import smarthome.house.domain.House;
import smarthome.house.infrastructure.HouseRepository;
import smarthome.shared.exception.ConstraintViolationException;
import smarthome.shared.exception.EntityNotFoundException;
import smarthome.shared.util.BaseService;
import smarthome.user.infrastructure.UserRepository;

import java.util.List;
import java.util.Optional;

@Service
@AllArgsConstructor
public class HouseService extends BaseService<House> {
    private final HouseRepository repository;
    private final UserRepository userRepository;

    private final TimerService timerService;
    private final TimerDtoMapper timerDtoMapper;

    private final ActuatorRepository actuatorRepository;

    @Override
    @Transactional
    public Optional<House> get(Long id, Long userId) {
        return repository.findById(id)
                .filter(h -> h.getUserId().equals(userId));
    }

    @Override
    @Transactional
    public List<House> list(Long userId) {
        return repository.findAllByParentId(userId);
    }

    @Override
    @Transactional
    public House create(House domain, Long userId) {
        if (!userRepository.existsById(domain.getUserId())) {
            throw new EntityNotFoundException("Пользователь с id " + domain.getUserId() + " не найден");
        }

        House house = repository.save(domain);

        TimerCreateDTO newTimerDto = new TimerCreateDTO(house.getName() + " Timer",
                "timer-" + house.getId(), house.getId(), 1L);
        Timer newTimer = timerDtoMapper.toDomain(newTimerDto);
        timerService.create(newTimer, userId);

        Actuator notificationActuator = new Actuator(null, house.getName() + " Notifier",
                "notifier-" + house.getId(), null, house.getId());
        actuatorRepository.save(notificationActuator);

        return house;
    }

    @Override
    @Transactional
    public House update(House domain, Long userId) {
        if (!userRepository.existsById(domain.getUserId())) {
            throw new EntityNotFoundException("Пользователь с id " + domain.getUserId() + " не найден");
        }

        Optional<House> currHouse = repository.findById(domain.getId());
        if (currHouse.isEmpty()) {
            throw new EntityNotFoundException("Дом с id " + domain.getId() + " не найден");
        }

        if (!currHouse.get().getUserId().equals(domain.getUserId())) {
            throw new ConstraintViolationException("Дом не может быть изменен другим пользователем");
        }

        return repository.save(domain);
    }

    @Override
    @Transactional
    public void delete(Long id, Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new EntityNotFoundException("Пользователь с id " + userId + " не найден");
        }

        Optional<House> currHouse = repository.findById(id);
        if (currHouse.isEmpty()) {
            throw new EntityNotFoundException("Дом с id " + id + " не найден");
        }

        if (!currHouse.get().getUserId().equals(userId)) {
            throw new ConstraintViolationException("Дом не может быть удален другим пользователем");
        }

        repository.deleteById(id);
    }
}
