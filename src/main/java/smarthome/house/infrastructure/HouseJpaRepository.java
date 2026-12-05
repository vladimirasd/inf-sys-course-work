package smarthome.house.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HouseJpaRepository extends JpaRepository<HouseJpaEntity, Long> {
    List<HouseJpaEntity> findAllByUser_Id(Long userId);
}
