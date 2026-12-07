package smarthome.device.presentation;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import smarthome.device.application.ActuatorService;
import smarthome.tag.domain.Tag;
import smarthome.device.domain.Actuator;
import smarthome.device.domain.Sensor;
import smarthome.user.domain.User;

import javax.swing.text.html.Option;
import java.util.List;
import java.util.Optional;

@RestController
@RequiredArgsConstructor
public class ActuatorContoller {

    private final ActuatorService actuatorService;

    @GetMapping("/api/actuators/{actuatorId}")
    public Actuator get(Long actuatorId, @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;

        return actuatorService.get(actuatorId, user.getId()).orElse(null);
    }

    @PostMapping("/api/actuators/create")
    public Actuator create(@RequestBody Actuator request, @AuthenticationPrincipal User user) {
        return actuatorService.create(request, user);
    }

    @PostMapping("/api/actuators/update")
    public void updateActuator(@RequestBody Actuator actuator, Long userId){
        
    }

    @PostMapping ("/api/actuators/delete")
    public void deleteActuator(Long actuatorId, Long userId){
        
    }

    @PostMapping ("/api/actuators/filter")
    public List<Actuator> filterActuators(@RequestBody Actuator actuator, List<Tag> tags, Long userId){
        return List.of();
    }

    @PostMapping("/api/actuators/{actuatorId}/add_tag/{tagId}")
    public void addTag(Long actuatorId, Long tagId, Long userId){
        
    }

    @PostMapping("/api/actuators/delete_tag")
    public void deleteTagFromActuator(Long actuatorId, Long tagId, Long userId){
        
    }


}
