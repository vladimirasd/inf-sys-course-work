package smarthome.device.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import smarthome.house.infrastructure.HouseJpaEntity;

import java.util.List;
import java.util.Optional;

@Repository
public interface SensorJpaRepository extends JpaRepository<SensorJpaEntity, Long> {
    List<SensorJpaEntity> findAllByHouse_Id(Long houseId);
    Optional<SensorJpaEntity> findByMqttTopicAndHouse_Id(String mqttTopic, Long houseId);


    @Query(value = "SELECT * FROM get_sensor_history(:sensorId, :userId, :from, :to)", nativeQuery = true)
    List<Object[]> getSensorHistoryNative(@Param("sensorId") Long sensorId, 
                                      @Param("userId") Long userId,
                                      @Param("from") Long from,
                                      @Param("to") Long to);
}
