package smarthome.scenario.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


@Repository
public interface ScenarioJpaRepository extends JpaRepository<ScenarioJpaEntity, Long> {
}
