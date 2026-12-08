BEGIN;

-- Получение логов сенсора
CREATE OR REPLACE FUNCTION get_sensor_history(
    param_sensor_id BIGINT,
    param_user_id   BIGINT,
    time_from       BIGINT DEFAULT (EXTRACT(EPOCH FROM now())::BIGINT - 30*24*3600),
    time_to         BIGINT DEFAULT EXTRACT(EPOCH FROM now())::BIGINT
) RETURNS TABLE (record_time BIGINT, value DECIMAL) AS $$
    BEGIN
        IF NOT EXISTS (
            SELECT 1 FROM sensors s JOIN houses h ON h.id = s.house_id
            WHERE s.id = param_sensor_id AND h.user_id = param_user_id
        ) THEN
            RAISE EXCEPTION 'Датчик % недоступен пользователю %', param_sensor_id, param_user_id;
        END IF;

        RETURN QUERY
            SELECT sl.date_and_time, sl.val
            FROM sensor_logs sl
            WHERE sl.sensor_id = param_sensor_id
                AND sl.date_and_time BETWEEN time_from AND time_to
            ORDER BY sl.date_and_time;
    END;
$$ LANGUAGE plpgsql;

-- Ручная активация скрипта
CREATE OR REPLACE FUNCTION manual_activate_scenario(
    param_scenario_id BIGINT,
    param_user_id     BIGINT
) RETURNS TABLE (actuator_id BIGINT, num INTEGER, command TEXT) AS $$
    DECLARE
        var_owner BIGINT;
        var_log_id BIGINT;
    BEGIN
        SELECT user_id INTO var_owner FROM scenarios WHERE id = param_scenario_id;
        IF var_owner IS DISTINCT FROM param_user_id THEN
            RAISE EXCEPTION 'Сценарий % недоступен пользователю %', param_scenario_id, param_user_id;
        END IF;

        INSERT INTO scenario_logs (scenario_id, date_and_time)
            VALUES (param_scenario_id, EXTRACT(EPOCH FROM now())::BIGINT);

        RETURN QUERY
            SELECT aa.actuator_id, aa.num, sa.compiled_expression
                FROM scenario_actions sa JOIN action_actuators aa ON aa.action_id = sa.id
                WHERE sa.scenario_id = param_scenario_id;
    END;
$$ LANGUAGE plpgsql;

COMMIT;