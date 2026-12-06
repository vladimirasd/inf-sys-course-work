package smarthome.scenario.infrastructure;

import org.springframework.stereotype.Component;
import smarthome.house.domain.House;
import smarthome.shared.util.BaseRepository;
import smarthome.scenario.domain.Scenario;
import java.util.List;

@Component
public class ScenarioRepository extends BaseRepository<Scenario, ScenarioJpaEntity, ScenarioMapper, ScenarioJpaRepository> {
    public ScenarioRepository(ScenarioMapper mapper, ScenarioJpaRepository jpaRepository) {
        super(mapper, jpaRepository);
    }
}
