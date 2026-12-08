package smarthome.scenario.infrastructure;

import org.springframework.stereotype.Component;
import smarthome.scenario.infrastructure.entity.ScenarioJpaEntity;
import smarthome.scenario.infrastructure.mapper.ScenarioMapper;
import smarthome.shared.util.BaseRepository;
import smarthome.scenario.domain.Scenario;

@Component
public class ScenarioRepository extends BaseRepository<Scenario, ScenarioJpaEntity, ScenarioMapper, ScenarioJpaRepository> {
    public ScenarioRepository(ScenarioMapper mapper, ScenarioJpaRepository jpaRepository) {
        super(mapper, jpaRepository);
    }

    public void delete(Scenario scenario){
        jpaRepo.deleteById(scenario.getId());
    }
}
