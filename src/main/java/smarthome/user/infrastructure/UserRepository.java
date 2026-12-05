package smarthome.user.infrastructure;

import org.springframework.stereotype.Component;
import smarthome.shared.util.BaseRepository;
import java.util.*;
import org.springframework.transaction.annotation.Transactional;

@Component
public class UserRepository extends BaseRepository<User, UserJpaEntity, UserMapper, UserJpaRepository> {
    public UserRepository(UserMapper mapper, UserJpaRepository jpaRepository) {
        super(mapper, jpaRepository);
    }

    @Transactional
    public User findByName(String name) {
        UserJpaEntity entity = jpaRepo.findByName(name).orElseGet(null);
        if(entity == null)
            return null;
        return mapper.toDomain(entity);
    }

}
