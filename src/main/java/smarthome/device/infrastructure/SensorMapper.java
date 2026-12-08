package smarthome.device.infrastructure;

import lombok.RequiredArgsConstructor;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;
import org.springframework.beans.factory.annotation.Autowired;
import smarthome.device.domain.Sensor;
import smarthome.house.infrastructure.HouseJpaEntity;
import smarthome.house.infrastructure.HouseJpaRepository;
import smarthome.shared.util.BaseMapper;
import smarthome.tag.infrastructure.TagMapper;

@Mapper(componentModel = "spring", uses = {TagMapper.class})
public abstract class SensorMapper implements BaseMapper<Sensor, SensorJpaEntity> {
    @Autowired
    protected HouseJpaRepository houseJpaRepository;

    @Override
    @Mapping(target = "house", source = "houseId", qualifiedByName = "houseFromId")
    @Mapping(target = "tags", source = "tags")
    public abstract SensorJpaEntity toJpaEntity(Sensor sensor);

    @Override
    @Mapping(target = "houseId", source = "house.id")
    @Mapping(target = "tags", source = "tags")
    public abstract Sensor toDomain(SensorJpaEntity entity);

    @Named("houseFromId")
    public HouseJpaEntity mapHouseIdToHouse(Long houseId) {
        if (houseId == null) return null;
        return houseJpaRepository.getReferenceById(houseId);
    }
}