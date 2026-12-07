package smarthome.device.infrastructure;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import smarthome.device.domain.Actuator;
import smarthome.device.domain.Sensor;
import smarthome.house.infrastructure.HouseJpaEntity;
import smarthome.shared.util.BaseMapper;
import smarthome.tag.infrastructure.*
;
@Mapper(componentModel = "spring", uses = {TagMapper.class})
public abstract class ActuatorMapper implements BaseMapper<Actuator, ActuatorJpaEntity> {

    @Override
    @Mapping(target = "house", source = "houseId")
    @Mapping(target = "tags", source = "tags")
    public abstract ActuatorJpaEntity toJpaEntity(Actuator actuator);

    @Override
    @Mapping(target = "houseId", source = "house.id")
    @Mapping(target = "tags", source = "tags")
    public abstract Actuator toDomain(ActuatorJpaEntity actuator);

    public HouseJpaEntity mapHouseIdToHouse(Long houseId) {
        if (houseId == null) return null;
        HouseJpaEntity house = new HouseJpaEntity();
        house.setId(houseId);
        return house;
    }
}