package smarthome.scenario.infrastructure;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import smarthome.scenario.domain.ConditionSensor;
import smarthome.shared.util.BaseMapper;

@Mapper(componentModel = "spring")
public interface ConditionSensorMapper extends BaseMapper<ConditionSensor, ConditionSensorJpaEntity> {

    @Override
    @Mapping(target = "condition", ignore = true) 
    ConditionSensorJpaEntity toJpaEntity(ConditionSensor cs);

    @Override
    @Mapping(target = "condition", ignore = true) 
    ConditionSensor toDomain(ConditionSensorJpaEntity e);
}