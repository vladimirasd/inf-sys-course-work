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
import smarthome.scenario.application.ScenarioService;
import smarthome.scenario.domain.ActionActuator;
import smarthome.scenario.domain.ConditionSensor;
import smarthome.scenario.domain.Scenario;
import smarthome.scenario.domain.ScenarioCondition;
import smarthome.scenario.domain.ScenarioAction;

@RestController
public class ScnenarioComtroller {

    ScenarioService scenarioService;

    public ScnenarioComtroller(ScenarioService scenarioService) {
        this.scenarioService = scenarioService;
    }

    @PostMapping ("/api/scenarios/create")
    public void createScenario(@RequestBody Scenario scenario, Long userId){
        scenarioService.createScenario(scenario, userId);
    }


    @PostMapping ("/api/scenarios/read")
    public List<Scenario> readScenarios(@RequestBody Long scenarioId, Long userId){
        return scenarioService.readScenarios(scenarioId, userId);
    }

    @PostMapping ("/api/scenarios/update")
    public void updateScenario(@RequestBody Scenario scenario, Long userId){
        scenarioService.updateScenario(scenario, userId);
    }

    @PostMapping ("/api/scenarios/delete")
    public void deleteScenario(@RequestBody Long scenarioId, Long userId){
        scenarioService.deleteScenario(scenarioId, userId);
    }

    @PostMapping ("/api/scenarios/filter")
    public void filterScenarios(@RequestBody List<Tag> tags, Long userId){
        scenarioService.filterScenarios(tags, userId);
    }
    
    @PostMapping("/api/scenarios/add_tag")
    public void addTagToScenario(@RequestBody Long scenarioId, @RequestBody Long tagId,Long userId){
        scenarioService.addTagToScenario(scenarioId, tagId, userId);
    }

    @PostMapping("/api/scenarios/delete_tag")
    public void deleteTagFromScenario(@RequestBody Long scenarioId, @RequestBody Long tagId, Long userId){
        scenarioService.deleteTagFromScenario(scenarioId, tagId, userId);
    }

    @PostMapping ("/api/scenarios/add_condition_sensor")
    public void addConditionSensorToScenario(@RequestBody Long scenarioId, @RequestBody ScenarioCondition conditionSensor, Long userId){
        scenarioService.addConditionToScenario(scenarioId, conditionSensor, userId);
    }

    @PostMapping ("/api/scenarios/add_action_actuator")
    public void addActionActuatorToScenario(@RequestBody Long scenarioId, @RequestBody ScenarioAction actionActuator, Long userId){
        scenarioService.addActionToScenario(scenarioId, actionActuator, userId);
    }   

    @PostMapping ("/api/scenarios/forse")
    public void forceScenario(@RequestBody Long scenarioId, Long userId){
        scenarioService.forceScenario(scenarioId, userId);
    }


}
