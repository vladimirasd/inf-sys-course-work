package smarthome.user.infrastructure;

import smarthome.shared.util.BaseRepository;
import smarthome.user.domain.User;

import java.util.Optional;

public class UserRepository extends BaseRepository<User, UserJpaEntity, UserMapper, UserJpaRepository> {
    public UserRepository(UserMapper mapper, UserJpaRepository userJpaRepository) {
        super(mapper, userJpaRepository);
    }

    public Optional<User> findByName(String name) {
        return jpaRepo.findByName(name).map(mapper::toDomain);
    }

    public boolean existsByName(String name) {
        return jpaRepo.existsByName(name);
    }

    public boolean existsByEmail(String email) {
        return jpaRepo.existsByEmail(email);
    }
}
