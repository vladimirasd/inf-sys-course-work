package smarthome.house.infrastructure;

import org.springframework.stereotype.Component;
import smarthome.house.domain.House;
import smarthome.shared.util.BaseRepository;

@Component
public class HouseRepository extends BaseRepository<House, HouseJpaEntity, HouseMapper, HouseJpaRepository> {
    public HouseRepository(HouseMapper mapper, HouseJpaRepository jpaRepository) {
        super(mapper, jpaRepository);
    }
}
