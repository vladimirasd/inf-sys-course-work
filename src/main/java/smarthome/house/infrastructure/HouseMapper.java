package smarthome.house.infrastructure;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import smarthome.house.domain.House;
import smarthome.shared.util.BaseMapper;
import smarthome.user.infrastructure.UserJpaEntity;

@Mapper(componentModel = "spring")
public interface HouseMapper extends BaseMapper<House, HouseJpaEntity> {

    @Override
    @Mapping(target = "user", source = "userId")
    HouseJpaEntity toJpaEntity(House house);

    @Override
    @Mapping(target = "userId", source = "user.id")
    House toDomain(HouseJpaEntity entity);

    default UserJpaEntity mapUserIdToUser(Long userId) {
        if (userId == null) return null;
        UserJpaEntity user = new UserJpaEntity();
        user.setId(userId);
        return user;
    }
}