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

    @PostMapping ("/api/scenarios/force")
    public void forceScenario(@RequestBody Long scenarioId, Long userId){
        scenarioService.forceScenario(scenarioId, userId);
    }


}
