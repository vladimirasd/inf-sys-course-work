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
import smarthome.device.domain.Sensor;
import java.util.List;

@RestController
public class SensorContoller {


    public SensorContoller() {
    }

    @PostMapping ("/api/sensors/create")
    public String createSensor(@RequestBody Sensor sensor, Long userId){
        
    }

    @PostMapping ("/api/sensors/read")
    public String readSensor(Long sensorId, Long userId){
        
    }

    @PostMapping ("/api/sensors/update")
    public String updateSensor(@RequestBody Sensor sensor, Long userId){
        
    }

    @PostMapping ("/api/sensors/delete")
    public String deleteSensor(Long sensorId, Long userId){
        
    }

    @PostMapping ("/api/sensors/filter")
    public String filterSensors(@RequestBody Sensor sensor, List<Tag> tags, Long userId){
        
    }

    @PostMapping("/api/sensors/add_tag")
    public String addTagToSensor(Long sensorId, Long tagId, Long userId){
        
    }
   
    @PostMapping("/api/sensors/delete_tag")
    public String deleteTagFromSensor(Long sensorId, Long tagId, Long userId){
        
    }

}
