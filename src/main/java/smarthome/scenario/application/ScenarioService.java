package smarthome.scenario.application;
import smarthome.scenario.domain.ScenarioCondition;
import smarthome.scenario.infrastructure.*;
import smarthome.telemetry.infrastructure.SensorLogJpaRepository;

import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.Optional;
public class ScenarioService {

    ScenarioExecuter scenarioExecuter;;
    ScenarioJpaRepository scenarioJpaRepository;;
    SensorLogJpaRepository sensorLogJpaRepository;;

    public ScenarioService(ScenarioExecuter scenarioExecuter, ScenarioJpaRepository scenarioRepository, SensorLogJpaRepository sensorLogJpaRepository) {
        this.scenarioExecuter = scenarioExecuter;
        this.scenarioJpaRepository = scenarioRepository;
        this.sensorLogJpaRepository = sensorLogJpaRepository;
    }

    public void executeScenario(Long scenarioId, Long userId) {
        
        Optional<ScenarioJpaEntity> scenario = scenarioJpaRepository.findById(scenarioId);

        if (scenario.isEmpty()) {
            throw new RuntimeException("Scenario not found");
        
        }

        if (!scenario.get().getUser().getId().equals(userId)) {
            throw new RuntimeException("Scenario does not belong to user");
        }

        Map<String, Object> variables = scenario.get().getConditions().stream()
                .flatMap((group) -> group.getConditionSensors().stream())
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

        boolean result = scenarioExecuter.execute(expression, variables);

        if(result){
            
            // Сделать лог и выполнить действия
        }
    }
}
