package smarthome.scenario.infrastructure;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import smarthome.scenario.domain.ScenarioAction;
import smarthome.shared.util.BaseMapper;

@Mapper(componentModel = "spring", uses = {ActionActuatorMapper.class})
public interface ScenarioActionMapper extends BaseMapper<ScenarioAction, ScenarioActionJpaEntity> {

    @Override
    @Mapping(target = "scenario", ignore = true)
    ScenarioActionJpaEntity toJpaEntity(ScenarioAction domain);

    @Override
    @Mapping(target = "scenario", ignore = true)
    ScenarioAction toDomain(ScenarioActionJpaEntity entity);
}