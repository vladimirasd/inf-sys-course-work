package smarthome.scenario.application;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

import java.util.*;

@Getter
public class ActuatorCommand {
    private final String cmd;
    private final List<String> exprs;

    @JsonCreator(mode = JsonCreator.Mode.DELEGATING)
    public ActuatorCommand(List<String> arr) {
        if (arr == null || arr.isEmpty()) {
            throw new IllegalArgumentException("Массив должен содержать хотя бы команду");
        }
        this.cmd = Objects.requireNonNull(arr.get(0), "команда не может быть null");
        this.exprs = arr.size() > 1
                ? List.copyOf(arr.subList(1, arr.size()))
                : Collections.emptyList();
    }

    @JsonCreator(mode = JsonCreator.Mode.DELEGATING)
    public ActuatorCommand(String cmd) {
        if (cmd == null || cmd.isBlank()) {
            throw new IllegalArgumentException("Команда не может быть пустой");
        }

        this.cmd = cmd;
        this.exprs = Collections.emptyList();
    }

    @JsonValue
    public List<String> toList() {
        List<String> result = new ArrayList<>(exprs.size() + 1);
        result.add(cmd);
        result.addAll(exprs);

        return result;
    }
}