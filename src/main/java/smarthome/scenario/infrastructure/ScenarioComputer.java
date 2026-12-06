package smarthome.scenario.infrastructure;

import java.util.Map;

import com.ezylang.evalex.data.EvaluationValue;
import com.ezylang.evalex.Expression;
import com.ezylang.evalex.data.EvaluationValue;
import org.springframework.stereotype.Component;

@Component 
public class ScenarioComputer {


    public boolean compute(String formula, Map<String, Object> variables){

        Expression expr = new Expression(formula);

        expr.withValues(variables);
        EvaluationValue result;

        try{

            result = expr.evaluate();

        }catch(Exception e){

            System.out.println("Parse/compute problem");
            result = EvaluationValue.FALSE;

        }

        return result.getBooleanValue();

    }

}
