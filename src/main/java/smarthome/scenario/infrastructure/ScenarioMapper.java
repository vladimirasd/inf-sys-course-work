package smarthome.scenario.infrastructure;

import org.mapstruct.Mapper;
import smarthome.shared.util.BaseMapper;
import smarthome.scenario.domain.Scenario;
import smarthome.tag.infrastructure.TagMapper;

@Mapper(componentModel = "spring", uses = {
        ScenarioConditionMapper.class,
        ScenarioActionMapper.class,
        TagMapper.class
})
public abstract class ScenarioMapper implements BaseMapper<Scenario, ScenarioJpaEntity> {
}
