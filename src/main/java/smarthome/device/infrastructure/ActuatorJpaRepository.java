package smarthome.device.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ActuatorJpaRepository extends JpaRepository<ActuatorJpaEntity, Long> {
    List<ActuatorJpaEntity> findAllByHouse_Id(Long houseId);
}
