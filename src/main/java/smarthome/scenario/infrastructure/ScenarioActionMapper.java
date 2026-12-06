package smarthome.scenario.infrastructure;

import org.mapstruct.Mapper;
import smarthome.scenario.domain.ScenarioAction;
import smarthome.shared.util.BaseMapper;

@Mapper(componentModel = "spring")
public abstract class ScenarioActionMapper implements BaseMapper<ScenarioAction, ScenarioActionJpaEntity> {
}

