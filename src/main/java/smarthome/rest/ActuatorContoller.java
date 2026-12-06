package smarthome.rest;

import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletResponse;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import smarthome.user.application.UserService;
import smarthome.user.domain.User;
import smarthome.security.JWTService;
import jakarta.servlet.http.Cookie;
import smarthome.tag.application.TagService;
import smarthome.tag.domain.Tag;
import smarthome.device.domain.Actuator;
import java.util.List;

@RestController
public class ActuatorContoller {


    public ActuatorContoller() {
    }

    @PostMapping ("/api/actuators/create")
    public String createActuator(@RequestBody Actuator actuator, Long userId){
        
    }

    @PostMapping ("/api/actuators/read")
    public String readActuator(Long actuatorId, Long userId){
        
    }

    @PostMapping ("/api/actuators/update")
    public String updateActuator(@RequestBody Actuator actuator, Long userId){
        
    }

    @PostMapping ("/api/actuators/delete")
    public String deleteActuator(Long actuatorId, Long userId){
        
    }

    @PostMapping ("/api/actuators/filter")
    public String filterActuators(@RequestBody Actuator actuator, List<Tag> tags, Long userId){
        
    }

    @PostMapping("/api/actuators/add_tag")
    public String addTagToActuator(Long actuatorId, Long tagId, Long userId){
        
    }

    @PostMapping("/api/actuators/delete_tag")
    public String deleteTagFromActuator(Long actuatorId, Long tagId, Long userId){
        
    }


}
