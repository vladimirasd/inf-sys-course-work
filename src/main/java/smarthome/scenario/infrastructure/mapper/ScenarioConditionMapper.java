package smarthome.scenario.infrastructure.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import smarthome.scenario.domain.ScenarioCondition;
import smarthome.scenario.infrastructure.entity.ScenarioConditionJpaEntity;
import smarthome.shared.util.BaseMapper;

@Mapper(componentModel = "spring", uses = {ConditionSensorMapper.class})
public interface ScenarioConditionMapper extends BaseMapper<ScenarioCondition, ScenarioConditionJpaEntity> {

    @Override
    @Mapping(target = "scenario", ignore = true)
    ScenarioConditionJpaEntity toJpaEntity(ScenarioCondition condition);

    @Override
    @Mapping(target = "scenario", ignore = true)
    ScenarioCondition toDomain(ScenarioConditionJpaEntity entity);
}