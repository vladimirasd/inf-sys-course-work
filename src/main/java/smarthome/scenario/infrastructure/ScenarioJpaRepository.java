package smarthome.scenario.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import smarthome.scenario.infrastructure.entity.ScenarioJpaEntity;

import java.util.List;


@Repository
public interface ScenarioJpaRepository extends JpaRepository<ScenarioJpaEntity, Long> {
    @Query(value = "SELECT * FROM manual_activate_scenario(:scenarioId, :userId)",
            nativeQuery = true)
    List<Object[]> manualActivate(@Param("scenarioId") Long scenarioId,
                                  @Param("userId") Long userId);
}
