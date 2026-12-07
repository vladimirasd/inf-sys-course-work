package smarthome.scenario.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import smarthome.device.application.DevicePublisher;
import smarthome.device.domain.Actuator;
import smarthome.device.infrastructure.ActuatorJpaRepository;
import smarthome.device.infrastructure.ActuatorMapper;
import smarthome.scenario.infrastructure.ScenarioJpaRepository;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class ScenarioManualActivationAdapter {
    private final ScenarioJpaRepository scenarioJpa;
    private final ActuatorJpaRepository actuatorJpa;
    private final ActuatorMapper actuatorMapper;
    private final DevicePublisher devicePublisher;

    @Transactional
    public void activate(Long scenarioId, Long userId) {
        List<Object[]> rows = scenarioJpa.manualActivate(scenarioId, userId);

        Map<Long, List<String>> grouped = new LinkedHashMap<>();
        for (Object[] row : rows) {
            Long actuatorId = ((Number) row[0]).longValue();
            String command  = (String) row[1];
            if (command == null || command.isBlank()) continue;
            grouped.computeIfAbsent(actuatorId, k -> new ArrayList<>()).add(command);
        }
        if (grouped.isEmpty()) return;

        Map<Long, Actuator> actuators = actuatorJpa.findAllById(grouped.keySet()).stream()
                .map(actuatorMapper::toDomain)
                .collect(Collectors.toMap(Actuator::getId, a -> a));

        for (var e : grouped.entrySet()) {
            Actuator a = actuators.get(e.getKey());
            if (a == null) continue;

            for (var cmd : e.getValue()) {
                devicePublisher.publishActuator(a.getId(), cmd);
            }
        }
    }
}
