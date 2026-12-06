package smarthome.device.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import smarthome.house.infrastructure.HouseJpaEntity;

import java.util.List;
import java.util.Optional;

@Repository
public interface SensorJpaRepository extends JpaRepository<SensorJpaEntity, Long> {
    List<SensorJpaEntity> findAllByHouse_Id(Long houseId);
    Optional<SensorJpaEntity> findByMqttTopicAndHouse_Id(String mqttTopic, Long houseId);
}
