package smarthome.user.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

import smarthome.shared.util.*;
import smarthome.user.domain.User;
import smarthome.user.infrastructure.UserRepository;

import java.util.Optional;

@Service
public class UserService {
    private UserRepository userRepo;
    private HashService hashService;    

    public UserService(UserRepository userRepo, HashService hashService) {
        this.userRepo = userRepo; 
        this.hashService = hashService;
    }

    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public boolean tryLogin(User user){
        Optional<User> existingUser = userRepo.findByName(user.getName());

        if (existingUser.isEmpty()) {
            throw new IllegalArgumentException("No such user");
        }

        if(hashService.matches(user.getPassword(), existingUser.get().getPassword())){
            throw new IllegalArgumentException("Invalid password");
        }

        return true;
                
    }

    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public boolean tryRegister(User user){
        Optional<User> existingUser = userRepo.findByName(user.getName());

        if (existingUser.isEmpty()) {
            throw new IllegalArgumentException("No such user");
        }

        user.setPassword(hashService.hash(user.getPassword()));

        return true;
                
    }


}
