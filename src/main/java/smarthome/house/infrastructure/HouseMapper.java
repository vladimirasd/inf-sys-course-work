package smarthome.house.infrastructure;

import org.mapstruct.Mapper;
import smarthome.house.domain.House;
import smarthome.shared.util.BaseMapper;

@Mapper(componentModel = "spring")
public abstract class HouseMapper implements BaseMapper<House, HouseJpaEntity> {
}
