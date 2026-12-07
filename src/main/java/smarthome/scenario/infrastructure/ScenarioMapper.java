package smarthome.scenario.infrastructure;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import smarthome.shared.util.BaseMapper;
import smarthome.scenario.domain.Scenario;
import smarthome.tag.infrastructure.TagMapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import smarthome.user.infrastructure.UserJpaEntity;
import org.mapstruct.AfterMapping; 

@Mapper(componentModel = "spring", uses = {
        ScenarioConditionMapper.class,
        ScenarioActionMapper.class,
        TagMapper.class
})
public abstract class ScenarioMapper implements BaseMapper<Scenario, ScenarioJpaEntity> {

    @Override
    @Mapping(target = "user", source = "userId")
    public abstract ScenarioJpaEntity toJpaEntity(Scenario scenario);

    @Override
    @Mapping(target = "userId", source = "user.id")
    public abstract Scenario toDomain(ScenarioJpaEntity entity);

    
    protected UserJpaEntity mapUserIdToUser(Long userId) {
        if (userId == null) return null;
        UserJpaEntity user = new UserJpaEntity();
        user.setId(userId);
        return user;
    }

   @AfterMapping
    protected void linkConditionsAndActions(Scenario scenario, @MappingTarget ScenarioJpaEntity entity) {
        if (entity.getConditions() != null) {
            for (ScenarioConditionJpaEntity c : entity.getConditions()) {
                c.setScenario(entity);
                if (c.getConditionSensors() != null) {
                    for (ConditionSensorJpaEntity cs : c.getConditionSensors()) {
                        cs.setCondition(c);
                    }
                }
            }
        }
        if (entity.getActions() != null) {
            for (ScenarioActionJpaEntity a : entity.getActions()) {
                a.setScenario(entity);
                if (a.getActionActuators() != null) {
                    for (ActionActuatorJpaEntity aa : a.getActionActuators()) {
                        aa.setAction(a);
                    }
                }
            }
        }
    }
}