package smarthome.user.infrastructure;

import org.mapstruct.Mapper;
import smarthome.shared.util.BaseMapper;

@Mapper(componentModel = "spring")
public abstract class UserMapper implements BaseMapper<User, UserJpaEntity> {
}
