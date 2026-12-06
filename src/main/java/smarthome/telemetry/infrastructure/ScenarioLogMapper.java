package smarthome.telemetry.infrastructure;

import org.mapstruct.Mapper;
import smarthome.shared.util.BaseMapper;
import smarthome.telemetry.domain.ScenarioLog;

@Mapper(componentModel = "spring")
public abstract class ScenarioLogMapper implements BaseMapper<ScenarioLog, ScenarioLogJpaEntity> {
}
