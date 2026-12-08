package smarthome.device.infrastructure;

import org.mapstruct.Mapper;
import smarthome.device.domain.Timer;
import smarthome.shared.util.BaseMapper;

@Mapper(componentModel = "spring", uses = { SensorMapper.class, ActuatorMapper.class })
public abstract class TimerMapper implements BaseMapper<Timer, TimerJpaEntity> {
}
