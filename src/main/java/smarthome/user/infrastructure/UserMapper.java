package smarthome.user.infrastructure;

import org.mapstruct.Mapper;
import smarthome.shared.util.BaseMapper;
import smarthome.user.domain.User;

@Mapper(componentModel = "spring")
public abstract class UserMapper implements BaseMapper<User, UserJpaEntity> {

    public  UserJpaEntity mapUserIdToUser(Long userId) {
        if (userId == null) return null;
        UserJpaEntity user = new UserJpaEntity();
        user.setId(userId);
        return user;
    }
    
}