package smarthome.scenario.application;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

public record ComputedActuatorCommand(String cmd, List<BigDecimal> values) {
    @JsonCreator(mode = JsonCreator.Mode.DELEGATING)
    public ComputedActuatorCommand(List<String> arr) {
        this(
                Objects.requireNonNull(arr.get(0), "команда не может быть null"),
                arr.size() > 1
                        ? arr.subList(1, arr.size()).stream().map(BigDecimal::new).toList()
                        : Collections.emptyList()
        );
    }

    @JsonValue
    public List<Object> toList() {
        List<Object> result = new ArrayList<>(values.size() + 1);
        result.add(cmd);
        result.addAll(values);

        return result;
    }
}
