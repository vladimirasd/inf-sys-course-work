package smarthome.telemetry.infrastructure;

import org.mapstruct.Mapper;
import smarthome.shared.util.BaseMapper;
import smarthome.telemetry.domain.ScenarioLog;
import smarthome.scenario.infrastructure.mapper.ScenarioMapper;

@Mapper(componentModel = "spring", uses = { ScenarioMapper.class })
public interface ScenarioLogMapper extends BaseMapper<ScenarioLog, ScenarioLogJpaEntity> {

}