package smarthome.scenario.application;
import smarthome.scenario.domain.ScenarioCondition;
import smarthome.scenario.infrastructure.*;
import smarthome.telemetry.infrastructure.SensorLogJpaRepository;
import smarthome.telemetry.infrastructure.ScenarioLogJpaRepository;
import smarthome.telemetry.infrastructure.ScenarioLogJpaEntity;
import smarthome.telemetry.infrastructure.ScenarioLogMapper;
import smarthome.telemetry.infrastructure.ScenarioLogRepository;
import smarthome.telemetry.domain.ScenarioLog;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.Optional;
import org.springframework.stereotype.Service;
import smarthome.scenario.domain.Scenario;
import smarthome.scenario.domain.ScenarioAction;
import smarthome.tag.domain.Tag;
import java.util.List;
import smarthome.device.domain.Sensor;
import smarthome.device.domain.Actuator;
import smarthome.scenario.domain.ConditionSensor;
import smarthome.scenario.domain.ActionActuator;
import java.util.ArrayList;
@Service
public class ScenarioService {

    ScenarioComputer scenarioComputer;
    ScenarioRepository scenarioRepository;
    SensorLogJpaRepository sensorLogJpaRepository;
    ScenarioLogRepository scenarioLogRepository;

    public ScenarioService(ScenarioComputer scenarioComputer, ScenarioRepository scenarioRepository, SensorLogJpaRepository sensorLogJpaRepository, ScenarioLogRepository scenarioLogRepository) {
        this.scenarioComputer = scenarioComputer;
        this.scenarioRepository = scenarioRepository;
        this.sensorLogJpaRepository = sensorLogJpaRepository;
        this.scenarioLogRepository = scenarioLogRepository;
    }

    public void executeScenario(Long scenarioId, Long userId) {
        
        Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);

        checkScenario(scenario, userId);

        Map<String, Object> variables = scenario.get().getConditions()
        .stream().flatMap((group) -> group.getConditionSensors().stream())
                .collect(Collectors.toMap(
                        condition -> "v" + condition.getNum(),
                        condition -> sensorLogJpaRepository
                                .findBySensor_IdOrderByTimestampDesc(condition.getSensor().getId())
                                .map(log -> log.getValue())
                                .orElse(null),
                        (a, b) -> b, 
                        HashMap::new 
                ));
        
        String expression = scenario.get().getConditions().stream()
        .map(condition -> condition.getCompiledExpression())
        .collect(Collectors.joining(" && "));

        boolean result = scenarioComputer.compute(expression, variables);

        if(result){
            
            

            logScenarioExecution(scenarioId, userId);

        }
    }

    public void forceExecuteScenario(Long scenarioId, Long userId){

        Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);

        checkScenario(scenario, userId);

        logScenarioExecution(scenarioId, userId);

    }

    public void logScenarioExecution(Long scenarioId, Long userId){

        ScenarioLog log = new ScenarioLog();

        Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);
        checkScenario(scenario, userId);
        log.setScenario(scenario.get());
        scenarioLogRepository.save(log);

    }

    public void checkScenario( Optional<Scenario> scenario, Long userId){

        if (scenario.isEmpty()) {
            throw new RuntimeException("Scenario not found");
        }

        if (!scenario.get().getUserId().equals(userId)) {
            throw new RuntimeException("Scenario does not belong to user");
        }

    }

    public void deleteScenario(Long scenarioId, Long userId){

        Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);

        checkScenario(scenario, userId);

        scenarioRepository.delete(scenario.get());

    }

    public void updateScenario(Scenario scenario, Long userId){

        checkScenario(Optional.of(scenario), userId);

        scenarioRepository.save(scenario);

    }

    public List<Scenario> readScenarios(Long scenarioId, Long userId){

        if(scenarioId != null){
            Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);
            checkScenario(scenario, userId);
            return List.of(scenario.get());
        } else {
            return scenarioRepository.findAll().stream()
                    .filter(s -> s.getUserId().equals(userId))
                    .collect(Collectors.toList());
        }

    }

    public Scenario createScenario(Scenario scenario, Long userId){ {

        scenario.setUserId(userId);

        return scenarioRepository.save(scenario);
    }

    public void addConditionToScenario(Long scenarioId, ScenarioCondition condition, Long userId){

        Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);

        checkScenario(scenario, userId);

        scenario.get().getConditions().add(condition);

        scenarioRepository.save(scenario.get());

    }

    public void addActionToScenario(Long scenarioId, ScenarioAction action, Long userId){

        Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);

        checkScenario(scenario, userId);

        scenario.get().getActions().add(action);

        scenarioRepository.save(scenario.get());

    }

    public List<Scenario> filterScenarios(List<Tag> tags, Long userId){

        return scenarioRepository.findAll().stream()
                .filter(s -> s.getUserId().equals(userId))
                .filter(s -> tags == null || tags.isEmpty() || s.getTags().containsAll(tags))
                .collect(Collectors.toList());

    }

    public void addTagToScenario(Long scenarioId, Long tagId, Long userId){

        Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);

        checkScenario(scenario, userId);

        Tag tag = new Tag();
        tag.setId(tagId);

        scenario.get().getTags().add(tag);

        scenarioRepository.save(scenario.get());

    }

    public void deleteTagFromScenario(Long scenarioId, Long tagId, Long userId){

        Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);

        checkScenario(scenario, userId);

        scenario.get().getTags().removeIf(tag -> tag.getId().equals(tagId));

        scenarioRepository.save(scenario.get());

    }

    





}
