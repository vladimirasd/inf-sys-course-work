package smarthome.telemetry.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ScenarioLogJpaRepository extends JpaRepository<ScenarioLogJpaEntity, Long> {
    List<ScenarioLogJpaEntity> findAllByUser_Id(Long userId);
}
