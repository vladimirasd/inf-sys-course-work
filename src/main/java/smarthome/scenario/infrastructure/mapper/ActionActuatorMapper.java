package smarthome.scenario.infrastructure.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import smarthome.scenario.domain.ActionActuator;
import smarthome.scenario.infrastructure.entity.ActionActuatorJpaEntity;
import smarthome.shared.util.BaseMapper;

@Mapper(componentModel = "spring")
public interface ActionActuatorMapper extends BaseMapper<ActionActuator, ActionActuatorJpaEntity> {

    @Override
    @Mapping(target = "action", ignore = true) 
    ActionActuatorJpaEntity toJpaEntity(ActionActuator cs);

    @Override
    @Mapping(target = "action", ignore = true) 
    ActionActuator toDomain(ActionActuatorJpaEntity e);
}