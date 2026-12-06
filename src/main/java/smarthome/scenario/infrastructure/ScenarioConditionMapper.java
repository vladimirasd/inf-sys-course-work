package smarthome.scenario.infrastructure;

import org.mapstruct.Mapper;
import smarthome.scenario.domain.ScenarioAction;
import smarthome.scenario.domain.ScenarioCondition;
import smarthome.shared.util.BaseMapper;

@Mapper(componentModel = "spring")
public abstract class ScenarioConditionMapper implements BaseMapper<ScenarioCondition, ScenarioConditionJpaEntity> {
}