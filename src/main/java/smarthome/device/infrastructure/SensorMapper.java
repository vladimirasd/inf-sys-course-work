package smarthome.device.infrastructure;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import smarthome.device.domain.Sensor;
import smarthome.house.infrastructure.HouseJpaEntity;
import smarthome.shared.util.BaseMapper;
@Mapper(componentModel = "spring")
public abstract class SensorMapper implements BaseMapper<Sensor, SensorJpaEntity> {

    @Mapping(target = "house", source = "houseId")
    public abstract SensorJpaEntity toJpaEntity(Sensor sensor);

    @Mapping(target = "houseId", source = "house.id")
    public abstract Sensor toDomain(SensorJpaEntity entity);

    public  HouseJpaEntity mapHouseIdToHouse(Long houseId) {
        if (houseId == null) return null;
        HouseJpaEntity house = new HouseJpaEntity();
        house.setId(houseId);
        return house;
    }
}
