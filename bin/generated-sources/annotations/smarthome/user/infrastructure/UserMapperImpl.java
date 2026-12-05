package smarthome.user.infrastructure;

import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-12-05T19:38:12+0300",
    comments = "version: 1.5.5.Final, compiler: Eclipse JDT (IDE) 3.46.200.v20261008-1115, environment: Java 25.0.4.1 (Eclipse Adoptium)"
)
@Component
public class UserMapperImpl extends UserMapper {

    @Override
    public UserJpaEntity toJpaEntity(User domain) {
        if ( domain == null ) {
            return null;
        }

        UserJpaEntity userJpaEntity = new UserJpaEntity();

        userJpaEntity.setEmail( domain.getEmail() );
        userJpaEntity.setName( domain.getName() );
        userJpaEntity.setPhone( domain.getPhone() );

        return userJpaEntity;
    }

    @Override
    public User toDomain(UserJpaEntity entity) {
        if ( entity == null ) {
            return null;
        }

        User user = new User();

        user.setEmail( entity.getEmail() );
        user.setName( entity.getName() );
        user.setPhone( entity.getPhone() );

        return user;
    }
}
