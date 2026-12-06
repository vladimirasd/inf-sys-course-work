package smarthome.device.infrastructure;

import org.mapstruct.Mapper;
import smarthome.device.domain.Sensor;
import smarthome.shared.util.BaseMapper;

@Mapper(componentModel = "spring")
public abstract class SensorMapper implements BaseMapper<Sensor, SensorJpaEntity> {
}
