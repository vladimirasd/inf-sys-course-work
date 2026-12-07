package smarthome.device.infrastructure;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import smarthome.device.domain.Sensor;
import smarthome.house.infrastructure.HouseJpaEntity;
import smarthome.shared.util.BaseMapper;
import smarthome.tag.infrastructure.TagMapper;

@Mapper(componentModel = "spring", uses = {TagMapper.class})
public abstract class SensorMapper implements BaseMapper<Sensor, SensorJpaEntity> {

    @Override
    @Mapping(target = "house", source = "houseId")
    @Mapping(target = "tags", source = "tags")
    public abstract SensorJpaEntity toJpaEntity(Sensor sensor);

    @Override
    @Mapping(target = "houseId", source = "house.id")
    @Mapping(target = "tags", source = "tags")
    public abstract Sensor toDomain(SensorJpaEntity entity);

    public HouseJpaEntity mapHouseIdToHouse(Long houseId) {
        if (houseId == null) return null;
        HouseJpaEntity house = new HouseJpaEntity();
        house.setId(houseId);
        return house;
    }
}