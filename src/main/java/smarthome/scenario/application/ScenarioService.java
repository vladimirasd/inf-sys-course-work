package smarthome.scenario.application;
import smarthome.scenario.domain.ScenarioCondition;
import smarthome.scenario.infrastructure.*;
import smarthome.telemetry.infrastructure.SensorLogJpaRepository;
import smarthome.telemetry.infrastructure.ScenarioLogJpaRepository;
import smarthome.telemetry.infrastructure.ScenarioLogJpaEntity;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.Optional;
import org.springframework.stereotype.Service;
import smarthome.scenario.domain.Scenario;
import smarthome.scenario.domain.ScenarioAction;

@Service
public class ScenarioService {

    ScenarioComputer scenarioComputer;
    ScenarioRepository scenarioRepository;
    SensorLogJpaRepository sensorLogJpaRepository;
    ScenarioLogJpaRepository scenarioLogJpaRepository;

    public ScenarioService(ScenarioComputer scenarioComputer, ScenarioRepository scenarioRepository, SensorLogJpaRepository sensorLogJpaRepository, ScenarioLogJpaRepository scenarioLogJpaRepository) {
        this.scenarioComputer = scenarioComputer;
        this.scenarioRepository = scenarioRepository;
        this.sensorLogJpaRepository = sensorLogJpaRepository;
        this.scenarioLogJpaRepository = scenarioLogJpaRepository;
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

        Optional<ScenarioJpaEntity> scenario = scenarioJpaRepository.findById(scenarioId);

        checkScenario(scenario, userId);

        logScenarioExecution(scenarioId, userId);

    }

    public void logScenarioExecution(Long scenarioId, Long userId){

        ScenarioLogJpaEntity log = new ScenarioLogJpaEntity();

        Optional<ScenarioJpaEntity> scenario = scenarioJpaRepository.findById(scenarioId);
        checkScenario(scenario, userId);
        log.setScenario(scenario.get());
        scenarioLogJpaRepository.save(log);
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

        Optional<ScenarioJpaEntity> scenario = scenarioJpaRepository.findById(scenarioId);

        checkScenario(scenario, userId);

        scenarioJpaRepository.delete(scenario.get());

    }

    public void updateScenario(ScenarioJpaEntity scenario, Long userId){

        checkScenario(Optional.of(scenario), userId);

        scenarioJpaRepository.save(scenario);

    }

    public ScenarioJpaEntity createScenario(ScenarioCondition condition, ScenarioAction action, List<Tag> tags, String description, String name, Long userId){

        Scenario scenario = new Scenario();
        scenario.setName(name);
        scenario.setDescr(description);
        scenario.setUserId(userId);
        scenario.setConditions(Collections.singletonList(condition));
        scenario.setActions(Collections.singletonList(action));
        scenario.setTags(tags);

        return scenarioJpaRepository.save(scenario);
    }




}
