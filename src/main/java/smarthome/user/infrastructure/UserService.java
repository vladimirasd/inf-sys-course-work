package smarthome.user.infrastructure;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

import smarthome.shared.util.*;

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

        User existingUser = userRepo.findByName(user.getName());

        if(existingUser == null){
            throw new IllegalArgumentException("No such user");
        }

        if(hashService.matches(user.getPassword(), existingUser.getPassword())){
            throw new IllegalArgumentException("Invalid password");
        }

        return true;
                
    }

    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public boolean tryRegister(User user){

        User existingUser = userRepo.findByName(user.getName());

        if(existingUser != null) {
            throw new IllegalArgumentException("No such user");
        }

        user.setPassword(hashService.hash(user.getPassword()));

        return true;
                
    }


}
