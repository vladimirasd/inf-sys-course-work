package smarthome.house.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface HouseJpaRepository extends JpaRepository<HouseJpaEntity, Long> {
}
