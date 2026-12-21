package smarthome.scenario.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class ActuatorCommandComputer {
    private final ObjectMapper mapper = new ObjectMapper();
    private final ScenarioComputer scenarioComputer;

    public Map<Integer, ComputedActuatorCommand> compute(String jsonCmd, Map<String, Object> variables) {
        return parseJson(jsonCmd)
                .entrySet()
                .stream()
                .map(p -> Map.entry(
                        p.getKey(), computeCommand(p.getValue(), variables)))
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));
    }

    public ComputedActuatorCommand computeCommand(ActuatorCommand actuatorCommand,
                                                  Map<String, Object> variables) {
        String cmd = scenarioComputer.computeCommand(actuatorCommand.getCmd(), variables);
        List<BigDecimal> values = actuatorCommand.getExprs()
                .stream()
                .map(expr -> scenarioComputer.computeValue(expr, variables))
                .toList();

        return new ComputedActuatorCommand(cmd, values);
    }

    public Map<Integer, ActuatorCommand> parseJson(String json) {
        try {
            return mapper.readValue(
                    json,
                    new TypeReference<HashMap<Integer, ActuatorCommand>>() {}
            );
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    public String toJson(ComputedActuatorCommand cmd) {
        try {
            return mapper.writeValueAsString(cmd);
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

}