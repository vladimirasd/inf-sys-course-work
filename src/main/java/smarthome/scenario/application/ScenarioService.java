package smarthome.scenario.application;

import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import smarthome.device.application.DevicePublisher;
import smarthome.scenario.domain.ScenarioCondition;
import smarthome.scenario.infrastructure.*;
import smarthome.telemetry.infrastructure.ScenarioLogRepository;
import smarthome.telemetry.domain.ScenarioLog;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import smarthome.scenario.domain.ActionActuator;
import smarthome.scenario.domain.ConditionSensor;
import smarthome.scenario.domain.Scenario;
import smarthome.scenario.domain.ScenarioAction;
import smarthome.tag.domain.Tag;

@Service
@RequiredArgsConstructor
public class ScenarioService {
    private final ScenarioComputer scenarioComputer;
    private final ActuatorCommandComputer actuatorCommandComputer;
    private final ScenarioRepository scenarioRepository;
    private final ScenarioLogRepository scenarioLogRepository;
    private final DevicePublisher devicePublisher;
    private final ScenarioManualActivationAdapter manualActivationAdapter;

    @Transactional
    public void activateScenario(Long scenarioId, Long userId) {
        Optional<Scenario> scenarioOpt = scenarioRepository.findById(scenarioId);
        checkScenario(scenarioOpt, userId);
        Scenario scenario = scenarioOpt.get();

        scenario.setActive(true);
        scenarioRepository.save(scenario);
    }

    @Transactional
    public void deactivateScenario(Long scenarioId, Long userId) {
        Optional<Scenario> scenarioOpt = scenarioRepository.findById(scenarioId);
        checkScenario(scenarioOpt, userId);
        Scenario scenario = scenarioOpt.get();

        scenario.setActive(false);
        scenarioRepository.save(scenario);
    }

    @Transactional
    public boolean canTriggerScenario(Long scenarioId, Long sensorId, Long userId) {
        Optional<Scenario> scenarioOpt = scenarioRepository.findById(scenarioId);
        if (scenarioOpt.isEmpty() || !scenarioOpt.get().getUserId().equals(userId)) {
            return false;
        }
        Scenario scenario = scenarioOpt.get();

        return scenario.getActive() && scenario.getConditions().stream()
                .flatMap(group -> group.getConditionSensors().stream())
                .anyMatch(cs -> cs.getSensor() != null && cs.getSensor().getId().equals(sensorId));
    }

    @Transactional
    public void executeScenario(Long scenarioId, Long userId) {
        Optional<Scenario> scenarioOpt = scenarioRepository.findById(scenarioId);
        checkScenario(scenarioOpt, userId);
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


        for (var group : scenario.getConditions()) {
            for (var cs : group.getConditionSensors()) {
                String key = "v" + cs.getNum();
                variables.putIfAbsent(key, java.math.BigDecimal.ZERO);
            }
        }

        String expression = scenario.getConditions().stream()
            .map(ScenarioCondition::getCompiledExpression)
            .filter(s -> s != null && !s.isBlank())
            .collect(Collectors.joining(" AND "));

        boolean result = scenarioComputer.computeCondition(expression, variables);

        if (result) {
            logScenarioExecution(scenarioId, userId);

            for (ScenarioAction action : scenario.getActions()) {
                String command = action.getCompiledExpression();
                if (command == null || command.isBlank()) continue;

                Map<Integer, ComputedActuatorCommand> cmds = actuatorCommandComputer.compute(command, variables);
                for (ActionActuator ref : action.getActionActuators()) {
                    devicePublisher.publishActuator(ref.getActuator().getId(),
                            actuatorCommandComputer.toJson(cmds.get(ref.getNum())));
                }
            }
        }
    }

    @Transactional
    public void forceScenario(Long scenarioId, Long userId){
        Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);
        checkScenario(scenario, userId);

        logScenarioExecution(scenarioId, userId);
        manualActivationAdapter.activate(scenarioId, userId);
    }

    @Transactional
    public List<ScenarioLog> readLogs(Long scenarioId, Long userId){
        return scenarioLogRepository.findByScenarioId(scenarioId);
    }

    private void sendActuatorCommands() {

    }

    @Transactional
    public void logScenarioExecution(Long scenarioId, Long userId){

        ScenarioLog log = new ScenarioLog();

        Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);
        checkScenario(scenario, userId);
        log.setScenario(scenario.get());
        log.setTimestamp(Instant.now().toEpochMilli());

        scenarioLogRepository.save(log);

    }

    @Transactional
    public void checkScenario( Optional<Scenario> scenario, Long userId){

        if (scenario.isEmpty()) {
            throw new RuntimeException("Сценарий не найден");
        }

        if (!scenario.get().getUserId().equals(userId)) {
            throw new RuntimeException("Пользователь " + userId + " не может использовать сценарий пользователя "
                    + scenario.get().getUserId());
        }

    }

    @Transactional
    public void deleteScenario(Long scenarioId, Long userId){

        Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);

        checkScenario(scenario, userId);

        scenarioRepository.delete(scenario.get());

    }

    @Transactional
    public void updateScenario(Scenario scenario, Long userId){

        checkScenario(Optional.of(scenario), userId);

        scenarioRepository.save(scenario);

    }

    @Transactional
    public List<Scenario> readScenarios(Long userId){


        return scenarioRepository.findAll().stream()
                .filter(s -> s.getUserId().equals(userId))
                .collect(Collectors.toList());

    }

    @Transactional
    public Scenario createScenario(Scenario scenario, Long userId) {
        scenario.setId(null);
        scenario.setUserId(userId);

        if (scenario.getConditions() != null) {
            for (ScenarioCondition c : scenario.getConditions()) {
                c.setId(null);
                c.setScenario(scenario);
                if (c.getConditionSensors() != null) {
                    for (ConditionSensor cs : c.getConditionSensors()) {
                        cs.setId(null);
                        cs.setCondition(c);
                    }
                }
            }
        }

        if (scenario.getActions() != null) {
            for (ScenarioAction a : scenario.getActions()) {
                a.setId(null);
                a.setScenario(scenario);
                if (a.getActionActuators() != null) {
                    for (ActionActuator aa : a.getActionActuators()) {
                        aa.setId(null);
                        aa.setAction(a);
                    }
                }
            }
        }

        return scenarioRepository.save(scenario);
    }


    @Transactional
    public void addConditionToScenario(Long scenarioId, ScenarioCondition condition, Long userId){

        Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);

        checkScenario(scenario, userId);

        scenario.get().getConditions().add(condition);

        scenarioRepository.save(scenario.get());

    }

    @Transactional
    public void addActionToScenario(Long scenarioId, ScenarioAction action, Long userId){

        Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);

        checkScenario(scenario, userId);

        scenario.get().getActions().add(action);

        scenarioRepository.save(scenario.get());

    }

    @Transactional
    public List<Scenario> filterScenarios(List<Tag> tags, Long userId){

        return scenarioRepository.findAll().stream()
                .filter(s -> s.getUserId().equals(userId))
                .filter(s -> tags == null || tags.isEmpty() || s.getTags().containsAll(tags))
                .collect(Collectors.toList());

    }

    @Transactional
    public void addTagToScenario(Long scenarioId, Long tagId, Long userId){

        Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);

        checkScenario(scenario, userId);

        Tag tag = new Tag();
        tag.setId(tagId);

        scenario.get().getTags().add(tag);

        scenarioRepository.save(scenario.get());

    }

    @Transactional
    public void deleteTagFromScenario(Long scenarioId, Long tagId, Long userId){

        Optional<Scenario> scenario = scenarioRepository.findById(scenarioId);

        checkScenario(scenario, userId);

        scenario.get().getTags().removeIf(tag -> tag.getId().equals(tagId));

        scenarioRepository.save(scenario.get());

    }







}
