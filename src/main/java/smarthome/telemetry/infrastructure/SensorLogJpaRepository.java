package smarthome.telemetry.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.*;

@Repository
public interface SensorLogJpaRepository extends JpaRepository<SensorLogJpaEntity, Long> {
    Optional<SensorLogJpaEntity> findBySensor_IdOrderByTimestampDesc(Long sensorId);
}

