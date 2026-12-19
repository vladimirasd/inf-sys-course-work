package smarthome.scenario.presentation;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import smarthome.tag.domain.Tag;
import smarthome.user.domain.User;

import java.util.List;
import smarthome.scenario.application.ScenarioService;
import smarthome.scenario.domain.Scenario;
import smarthome.scenario.domain.ScenarioCondition;
import smarthome.scenario.domain.ScenarioAction;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import smarthome.telemetry.domain.ScenarioLog;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
public class ScenarioController {

    ScenarioService scenarioService;

    public ScenarioController(ScenarioService scenarioService) {
        this.scenarioService = scenarioService;
    }

    @PostMapping ("/api/scenarios/create")
    public void createScenario(@RequestBody Scenario scenario,  @AuthenticationPrincipal User user){
        scenario.setActive(true);
        scenarioService.createScenario(scenario, user.getId());
    }

    @PostMapping ("/api/scenarios/read")
    public List<Scenario> readScenarios(@AuthenticationPrincipal User user){
        return scenarioService.readScenarios(user.getId());
    }

    @PostMapping ("/api/scenarios/activate/{scenarioId}")
    public void activateScenario(@PathVariable Long scenarioId, @AuthenticationPrincipal User user){
        scenarioService.activateScenario(scenarioId, user.getId());
    }

    @PostMapping ("/api/scenarios/deactivate/{scenarioId}")
    public void deactivateScenario(@PathVariable Long scenarioId, @AuthenticationPrincipal User user){
        scenarioService.deactivateScenario(scenarioId, user.getId());
    }

    @PostMapping ("/api/scenarios/update")
    public void updateScenario(@RequestBody Scenario scenario, @AuthenticationPrincipal User user){
        System.out.println(scenario);
        scenarioService.updateScenario(scenario, user.getId());
    }


    @DeleteMapping("/api/scenarios/{scenarioId}")
    public void delete(@PathVariable Long scenarioId, @AuthenticationPrincipal User user) {

        System.out.println("FORCE SCENARIO: " + scenarioId + " USER: " + user.getId());
        scenarioService.deleteScenario(scenarioId, user.getId());
    }

    @PostMapping ("/api/scenarios/filter")
    public void filterScenarios(@RequestBody List<Tag> tags, @AuthenticationPrincipal User user){
        scenarioService.filterScenarios(tags, user.getId());
    }
    
    @PostMapping("/api/scenarios/add_tag")
    public void addTagToScenario(@RequestBody Long scenarioId, @RequestBody Long tagId, @AuthenticationPrincipal User user){
        scenarioService.addTagToScenario(scenarioId, tagId, user.getId());
    }

    @PostMapping("/api/scenarios/delete_tag")
    public void deleteTagFromScenario(@RequestBody Long scenarioId, @RequestBody Long tagId, @AuthenticationPrincipal User user){
        scenarioService.deleteTagFromScenario(scenarioId, tagId, user.getId());
    }

    @PostMapping ("/api/scenarios/add_condition_sensor")
    public void addConditionSensorToScenario(@RequestBody Long scenarioId, @RequestBody ScenarioCondition conditionSensor, @AuthenticationPrincipal User user){
        scenarioService.addConditionToScenario(scenarioId, conditionSensor, user.getId());
    }

    @PostMapping ("/api/scenarios/add_action_actuator")
    public void addActionActuatorToScenario(@RequestBody Long scenarioId, @RequestBody ScenarioAction actionActuator, @AuthenticationPrincipal User user){
        scenarioService.addActionToScenario(scenarioId, actionActuator, user.getId());
    }   

    @PostMapping ("/api/scenarios/force")
    public void forceScenario(@RequestBody Long scenarioId, @AuthenticationPrincipal User user){

        System.out.println("FORCE SCENARIO: " + scenarioId + " USER: " + user.getId());

        scenarioService.forceScenario(scenarioId, user.getId());
    }

    @GetMapping ("/api/scenarios/log/{scenarioId}")
    public List<ScenarioLog> readLogs(@PathVariable Long scenarioId, @AuthenticationPrincipal User user){
        return scenarioService.readLogs(scenarioId, user.getId());
    }



}
