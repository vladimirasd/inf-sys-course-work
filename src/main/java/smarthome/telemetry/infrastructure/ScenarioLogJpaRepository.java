package smarthome.telemetry.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ScenarioLogJpaRepository extends JpaRepository<ScenarioLogJpaEntity, Long> {

    List<ScenarioLogJpaEntity> findAllByScenario_User_Id(Long userId);
    List<ScenarioLogJpaEntity> findByScenarioId(Long scenarioId);

}
