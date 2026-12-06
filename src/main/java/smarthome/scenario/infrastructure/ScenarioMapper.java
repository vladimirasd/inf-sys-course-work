package smarthome.scenario.infrastructure;

import org.mapstruct.Mapper;
import smarthome.shared.util.BaseMapper;
import smarthome.scenario.domain.Scenario;

@Mapper(componentModel = "spring", uses = { ScenarioActionMapper.class, ScenarioConditionMapper.class })
public abstract class ScenarioMapper implements BaseMapper<Scenario, ScenarioJpaEntity> {
}
