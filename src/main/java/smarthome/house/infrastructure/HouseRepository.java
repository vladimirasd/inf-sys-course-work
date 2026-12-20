package smarthome.house.infrastructure;

import org.springframework.stereotype.Component;
import smarthome.house.domain.House;
import smarthome.shared.util.BaseRepository;

import java.util.List;
import java.util.Optional;

@Component
public class HouseRepository extends BaseRepository<House, HouseJpaEntity, HouseMapper, HouseJpaRepository> {
    public HouseRepository(HouseMapper mapper, HouseJpaRepository jpaRepository) {
        super(mapper, jpaRepository);
    }

    @Override
    public List<House> findAllByParentId(Long id) {
        return jpaRepo.findAllByUser_Id(id)
                .stream()
                .map(mapper::toDomain)
                .toList();
    }

}
