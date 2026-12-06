package smarthome.telemetry.infrastructure;

import org.mapstruct.Mapper;
import smarthome.shared.util.BaseMapper;
import smarthome.telemetry.domain.SensorLog;

@Mapper(componentModel = "spring")
public abstract class SensorLogMapper implements BaseMapper<SensorLog, SensorLogJpaEntity> {
}
