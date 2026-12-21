package smarthome.scenario.application;

import java.math.BigDecimal;
import java.util.Map;

import com.ezylang.evalex.data.EvaluationValue;
import com.ezylang.evalex.Expression;
import org.springframework.stereotype.Component;

@Component
public class ScenarioComputer {
    public boolean computeCondition(String formula, Map<String, Object> variables) {
        try {
            return compute(formula, variables).getBooleanValue();
        } catch (Exception e) {
            System.err.println("Ошибка вычисления формулы: " + e.getMessage());
            return false;
        }
    }

    public String computeCommand(String formula, Map<String, Object> variables) {
        try {
            return compute(formula, variables).getStringValue();
        } catch (Exception e) {
            System.err.println("Ошибка вычисления формулы: " + e.getMessage());
            return "";
        }
    }

    public BigDecimal computeValue(String formula, Map<String, Object> variables) {
        try {
            return compute(formula, variables).getNumberValue();
        } catch (Exception e) {
            System.err.println("Ошибка вычисления формулы: " + e.getMessage());
            return BigDecimal.ZERO;
        }
    }

    private EvaluationValue compute(String formula, Map<String, Object> variables)
            throws Exception {
        if (formula == null || formula.isBlank()) {
            throw new IllegalArgumentException("Пустая формула");
        }

        Expression expr = new Expression(formula,
                com.ezylang.evalex.config.ExpressionConfiguration.defaultConfiguration());
        expr.withValues(variables);

        return expr.evaluate();
    }
}