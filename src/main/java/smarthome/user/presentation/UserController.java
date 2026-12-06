package smarthome.user.presentation;

import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletResponse;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import smarthome.user.application.UserService;
import smarthome.user.domain.User;
import smarthome.security.JWTService;
import jakarta.servlet.http.Cookie;

@RestController 
public class UserController {


    private final UserService userService;
    private final JWTService jwtService;

    public UserController(UserService userService, JWTService jwtService) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    @PostMapping("/api/auth/login")
    public void login(@RequestBody User user, HttpServletResponse response){

        if(userService.tryLogin(user)){
            String token = jwtService.generateUserToken(user.getName());
            
            Cookie cookie = new Cookie("Authorization", token);
            
            cookie.setHttpOnly(true);
            cookie.setSecure(true);
            cookie.setPath("/");
            cookie.setMaxAge(3600);

            response.addCookie(cookie);
        }

    }

    @PostMapping("/api/auth/register")
    public void register(@RequestBody User user, HttpServletResponse response){

        if(userService.tryRegister(user)){
            String token = jwtService.generateUserToken(user.getName());
            
            Cookie cookie = new Cookie("Authorization", token);
            
            cookie.setHttpOnly(true);
            cookie.setSecure(true);
            cookie.setPath("/");
            cookie.setMaxAge(3600);

            response.addCookie(cookie);
        }

    }


}
