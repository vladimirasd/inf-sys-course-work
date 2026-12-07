package smarthome.device.infrastructure;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import smarthome.device.domain.Actuator;
import smarthome.device.domain.Sensor;
import smarthome.house.infrastructure.HouseJpaEntity;
import smarthome.shared.util.BaseMapper;

@Mapper(componentModel = "spring")
public abstract class ActuatorMapper implements BaseMapper<Actuator, ActuatorJpaEntity> {

    @Mapping(target = "house", source = "houseId")
    public abstract ActuatorJpaEntity toJpaEntity(Actuator actuator);

    @Mapping(target = "houseId", source = "house.id")
    public abstract Actuator toDomain(ActuatorJpaEntity actuator);

    public  HouseJpaEntity mapHouseIdToHouse(Long houseId) {
        if (houseId == null) return null;
        HouseJpaEntity house = new HouseJpaEntity();
        house.setId(houseId);
        return house;
    }

}
