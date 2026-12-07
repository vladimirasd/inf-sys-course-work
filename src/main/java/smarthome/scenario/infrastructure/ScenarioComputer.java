package smarthome.scenario.infrastructure;

import java.util.Map;

import com.ezylang.evalex.data.EvaluationValue;
import com.ezylang.evalex.Expression;
import com.ezylang.evalex.data.EvaluationValue;
import org.springframework.stereotype.Component;

@Component
public class ScenarioComputer {

    public boolean compute(String formula, Map<String, Object> variables) {
        if (formula == null || formula.isBlank()) {
            return false;
        }
        try {
            Expression expr = new Expression(formula, 
                com.ezylang.evalex.config.ExpressionConfiguration.defaultConfiguration());
            expr.withValues(variables);
            EvaluationValue result = expr.evaluate();
            return result.getBooleanValue();
        } catch (Exception e) {
            System.err.println("Parse/compute problem: " + e.getMessage());
            return false;
        }
    }
}