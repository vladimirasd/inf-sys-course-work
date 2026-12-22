package smarthome.scenario.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import smarthome.device.application.DevicePublisher;
import smarthome.device.domain.Actuator;
import smarthome.device.infrastructure.ActuatorJpaRepository;
import smarthome.device.infrastructure.ActuatorMapper;
import smarthome.scenario.domain.Scenario;
import smarthome.scenario.infrastructure.ScenarioJpaRepository;
import smarthome.scenario.infrastructure.ScenarioRepository;

import java.util.*;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class ScenarioManualActivationAdapter {
    private final ScenarioRepository scenarioRepository;
    private final ActuatorCommandComputer actuatorCommandComputer;

    private final ScenarioJpaRepository scenarioJpa;
    private final ActuatorJpaRepository actuatorJpa;
    private final ActuatorMapper actuatorMapper;
    private final DevicePublisher devicePublisher;

    @Transactional
    public void activate(Long scenarioId, Long userId) {
        Optional<Scenario> scenarioOpt = scenarioRepository.findById(scenarioId);
        if (scenarioOpt.isEmpty()) {
            return;
        }
        Scenario scenario = scenarioOpt.get();

        Map<String, Object> variables = scenario.getConditions().stream()
                .flatMap(group -> group.getConditionSensors().stream())
                .filter(cs -> cs.getSensor() != null && cs.getSensor().getValue() != null)
                .collect(Collectors.toMap(
                        condition -> "v" + condition.getNum(),
                        condition -> condition.getSensor().getValue(),
                        (a, b) -> b,
                        HashMap::new
                ));

        List<Object[]> rows = scenarioJpa.manualActivate(scenarioId, userId);

        Map<Long, List<ComputedActuatorCommand>> grouped = new HashMap<>();
        for (Object[] row : rows) {
            Long actuatorId = ((Number) row[0]).longValue();
            Integer num = ((Number) row[1]).intValue();
            String command  = (String) row[2];

            if (command == null || command.isBlank()) {
                continue;
            }

            ComputedActuatorCommand parsedCmd = actuatorCommandComputer.compute(command, variables).get(num);
            if (parsedCmd == null) {
                continue;
            }

            grouped.computeIfAbsent(actuatorId, k -> new ArrayList<>()).add(parsedCmd);
        }
        if (grouped.isEmpty()) return;

        Map<Long, Actuator> actuators = actuatorJpa.findAllById(grouped.keySet()).stream()
                .map(actuatorMapper::toDomain)
                .collect(Collectors.toMap(Actuator::getId, a -> a));

        for (var e : grouped.entrySet()) {
            Actuator a = actuators.get(e.getKey());
            if (a == null) continue;

            for (var cmd : e.getValue()) {
                devicePublisher.publishActuator(a.getId(), actuatorCommandComputer.toJson(cmd));
            }
        }
    }
}
