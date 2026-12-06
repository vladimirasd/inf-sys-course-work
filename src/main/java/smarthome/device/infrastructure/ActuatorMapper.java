package smarthome.device.infrastructure;

import org.mapstruct.Mapper;
import smarthome.device.domain.Actuator;
import smarthome.shared.util.BaseMapper;

@Mapper(componentModel = "spring")
public abstract class ActuatorMapper implements BaseMapper<Actuator, ActuatorJpaEntity> {
}
