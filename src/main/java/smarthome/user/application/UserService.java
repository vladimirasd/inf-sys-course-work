package smarthome.user.application;

import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import smarthome.security.HashService;
import smarthome.shared.exception.ConstraintViolationException;
import smarthome.shared.exception.EntityNotFoundException;
import smarthome.user.domain.User;
import smarthome.user.infrastructure.UserRepository;

import java.util.Optional;

@Service
@AllArgsConstructor
public class UserService {
    private final UserRepository userRepo;
    private final HashService hashService;

    @Transactional
    public Optional<User> getByName(String name) {
        return userRepo.findByName(name);
    }

    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public boolean tryLogin(User user){

        Optional<User> existingUser = userRepo.findByName(user.getName());

        if (existingUser.isEmpty()) {
            throw new EntityNotFoundException("Пользователь не найден");
        }

        if (hashService.matches(user.getPassword(), existingUser.get().getPassword())){
            throw new ConstraintViolationException("Неверный пароль");
        }

        return true;
    }

    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public boolean tryRegister(User user) {
        Optional<User> existingUser = userRepo.findByName(user.getName());

        if (!existingUser.isEmpty()) {
            throw new EntityNotFoundException("Пользователь не уникален найден");
        }

        User hashedUser = new User(null, user.getName(), user.getEmail(),
                user.getPhone(), hashService.hash(user.getPassword()));
        
        userRepo.save(hashedUser);

        return true;
    }
}
