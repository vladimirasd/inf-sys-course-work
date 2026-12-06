package smarthome.device.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import smarthome.house.infrastructure.HouseJpaEntity;

import java.util.List;

@Repository
public interface SensorJpaRepository extends JpaRepository<SensorJpaEntity, Long> {
    List<SensorJpaEntity> findAllByHouse_Id(Long houseId);
}
