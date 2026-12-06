package smarthome.device.presentation;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import smarthome.tag.domain.Tag;
import smarthome.device.domain.Sensor;
import java.util.List;

@RestController
public class SensorContoller {


    public SensorContoller() {
    }

    @PostMapping ("/api/sensors/create")
    public void createSensor(@RequestBody Sensor sensor, Long userId){
        
    }

    @PostMapping ("/api/sensors/read")
    public List<Sensor> readSensor(Long sensorId, Long userId){
        return List.of();
    }

    @PostMapping ("/api/sensors/update")
    public void updateSensor(@RequestBody Sensor sensor, Long userId){
        
    }

    @PostMapping ("/api/sensors/delete")
    public void deleteSensor(Long sensorId, Long userId){
        
    }

    @PostMapping ("/api/sensors/filter")
    public List<Sensor> filterSensors(@RequestBody Sensor sensor, List<Tag> tags, Long userId){
        return List.of();
    }

    @PostMapping("/api/sensors/add_tag")
    public void addTagToSensor(Long sensorId, Long tagId, Long userId){
        
    }
   
    @PostMapping("/api/sensors/delete_tag")
    public void deleteTagFromSensor(Long sensorId, Long tagId, Long userId){
        
    }

}
