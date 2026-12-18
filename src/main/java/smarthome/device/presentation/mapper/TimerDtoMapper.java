package smarthome.device.presentation.mapper;

import org.springframework.stereotype.Component;
import smarthome.device.domain.Actuator;
import smarthome.device.domain.Sensor;
import smarthome.device.domain.Timer;
import smarthome.device.presentation.dto.*;
import smarthome.shared.util.BaseDtoMapper;

@Component
public class TimerDtoMapper implements BaseDtoMapper<Timer, TimerDTO,
        TimerCreateDTO, TimerUpdateDTO> {
    @Override
    public Timer toDomain(TimerCreateDTO timerCreateDTO) {
        Sensor sensor = new Sensor(null, timerCreateDTO.name(),
                null, timerCreateDTO.mqttTopic(), timerCreateDTO.houseId());
        sensor.setStoresLog(false);
        sensor.setOnline(true);

        Actuator resetActuator = new Actuator(null, timerCreateDTO.name() + " Reset",
                null, timerCreateDTO.mqttTopic(), timerCreateDTO.houseId());

        return new Timer(sensor, resetActuator, timerCreateDTO.updateInterval(),
                0L, timerCreateDTO.updateInterval());
    }

    @Override
    public void updateDomain(TimerUpdateDTO timerUpdateDTO, Timer domain) {
        domain.getSensor().setName(timerUpdateDTO.name());
        domain.getResetActuator().setName(timerUpdateDTO.name() + " Reset");

        domain.setUpdateInterval(timerUpdateDTO.updateInterval());
        domain.setDeadline(domain.getSecondsPassed() + timerUpdateDTO.updateInterval());
    }

    @Override
    public TimerDTO toDto(Timer domain) {
        return new TimerDTO(domain.getSensor().getId(), domain.getUpdateInterval(), domain.getSecondsPassed());
    }
}
