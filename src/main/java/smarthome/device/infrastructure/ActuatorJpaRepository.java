package smarthome.device.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ActuatorJpaRepository extends JpaRepository<ActuatorJpaEntity, Long> {
    List<ActuatorJpaEntity> findAllByHouse_Id(Long houseId);
    Optional<ActuatorJpaEntity> findByMqttTopicAndHouse_Id(String mqttTopic, Long houseId);
}
