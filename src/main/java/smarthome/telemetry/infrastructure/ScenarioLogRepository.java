package smarthome.telemetry.infrastructure;


import org.springframework.stereotype.Component;
import smarthome.shared.util.BaseRepository;
import smarthome.telemetry.domain.ScenarioLog;

@Component
public class ScenarioLogRepository extends BaseRepository<ScenarioLog, ScenarioLogJpaEntity, ScenarioLogMapper, ScenarioLogJpaRepository> {
    public ScenarioLogRepository(ScenarioLogMapper mapper, ScenarioLogJpaRepository jpaRepository) {
        super(mapper, jpaRepository);
    }

    public final java.util.List<ScenarioLog> findByScenarioId(Long scenarioId) {
        return jpaRepo.findByScenarioId(scenarioId).stream()
                .map(mapper::toDomain)
                .toList();
    }
}
