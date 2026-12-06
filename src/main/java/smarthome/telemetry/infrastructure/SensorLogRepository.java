package smarthome.telemetry.infrastructure;


import org.springframework.stereotype.Component;
import smarthome.shared.util.BaseRepository;
import smarthome.telemetry.domain.SensorLog;

@Component
public class SensorLogRepository extends BaseRepository<SensorLog, SensorLogJpaEntity, SensorLogMapper, SensorLogJpaRepository> {
    public SensorLogRepository(SensorLogMapper mapper, SensorLogJpaRepository jpaRepository) {
        super(mapper, jpaRepository);
    }
}
