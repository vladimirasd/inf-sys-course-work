BEGIN;

-- Сценарий содержит не меньше 1 условия и 1 действия
CREATE OR REPLACE FUNCTION check_scenario_complete() RETURNS TRIGGER AS $$
    DECLARE
        sc_id BIGINT;
        cond_count  INTEGER;
        act_count   INTEGER;
    BEGIN
        sc_id := COALESCE(NEW.scenario_id, OLD.scenario_id);
        IF NOT EXISTS (SELECT 1 FROM scenarios WHERE id = sc_id) THEN
            RETURN NULL;
        END IF;

        SELECT COUNT(*) INTO cond_count FROM scenario_conditions sc WHERE sc.scenario_id = sc_id;
        SELECT COUNT(*) INTO act_count  FROM scenario_actions sa    WHERE sa.scenario_id = sc_id;

        IF cond_count = 0 OR act_count = 0 THEN
            RAISE EXCEPTION
                'Сценарий % должен содержать хотя бы одно условие и одно действие (conditions=%, actions=%)',
                sc_id, cond_count, act_count;
        END IF;

        RETURN NULL;
    END;
$$ LANGUAGE plpgsql;

CREATE CONSTRAINT TRIGGER trigger_scenario_complete_cond
    AFTER INSERT OR UPDATE OR DELETE ON scenario_conditions
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION check_scenario_complete();

CREATE CONSTRAINT TRIGGER trigger_scenario_complete_act
    AFTER INSERT OR UPDATE OR DELETE ON scenario_actions
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION check_scenario_complete();

-- Условие ссылается хотя бы на один датчик
CREATE OR REPLACE FUNCTION check_condition_has_sensor() RETURNS TRIGGER AS $$
    DECLARE
        cond_id BIGINT;
        count   INTEGER;
    BEGIN
        if TG_TABLE_NAME = 'scenario_conditions' THEN
            cond_id := COALESCE(NEW.id, OLD.id);
        ELSIF TG_TABLE_NAME = 'condition_sensors' THEN
            cond_id := COALESCE(NEW.condition_id, OLD.condition_id);
        ELSE
            RAISE EXCEPTION 'Триггер вызван для неизвестной таблицы %', TG_TABLE_NAME;
        END IF;

        IF NOT EXISTS (SELECT 1 FROM scenario_conditions WHERE id = cond_id) THEN
            RETURN NULL;
        END IF;

        SELECT COUNT(*) INTO count FROM condition_sensors WHERE condition_id = cond_id;
        IF count = 0 THEN
            RAISE EXCEPTION 'Условие % должно ссылаться хотя бы на один датчик', cond_id;
        END IF;

        RETURN NULL;
    END;
$$ LANGUAGE plpgsql;

CREATE CONSTRAINT TRIGGER trigger_condition_has_sensor
    AFTER INSERT OR UPDATE ON scenario_conditions
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION check_condition_has_sensor();

CREATE CONSTRAINT TRIGGER trigger_condition_has_sensor
    AFTER INSERT OR UPDATE OR DELETE ON condition_sensors
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION check_condition_has_sensor();

-- Действие ссылается хотя бы на один актуатор
CREATE OR REPLACE FUNCTION check_action_has_actuator() RETURNS TRIGGER AS $$
    DECLARE
        act_id BIGINT;
        count   INTEGER;
    BEGIN
        if TG_TABLE_NAME = 'scenario_actions' THEN
            act_id := COALESCE(NEW.id, OLD.id);
        ELSIF TG_TABLE_NAME = 'action_actuators' THEN
            act_id := COALESCE(NEW.action_id, OLD.action_id);
        ELSE
            RAISE EXCEPTION 'Триггер вызван для неизвестной таблицы %', TG_TABLE_NAME;
        END IF;

        IF NOT EXISTS (SELECT 1 FROM scenario_actions WHERE id = act_id) THEN
            RETURN NULL;
        END IF;

        SELECT COUNT(*) INTO count FROM action_actuators WHERE action_id = act_id;
        IF count = 0 THEN
            RAISE EXCEPTION 'Действие % должно ссылаться хотя бы на один актуатор', act_id;
        END IF;

        RETURN NULL;
    END;
$$ LANGUAGE plpgsql;

CREATE CONSTRAINT TRIGGER trigger_action_has_actuator
    AFTER INSERT OR UPDATE ON scenario_actions
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION check_action_has_actuator();

CREATE CONSTRAINT TRIGGER trigger_action_has_actuator
    AFTER INSERT OR UPDATE OR DELETE ON action_actuators
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION check_action_has_actuator();

-- Сценарий и датчик принадлежат одному пользователю
CREATE OR REPLACE FUNCTION check_condition_sensor_user() RETURNS TRIGGER AS $$
    DECLARE
        scenario_id   BIGINT;
        scenario_user BIGINT;
        sensor_user   BIGINT;
    BEGIN
        SELECT s.id, s.user_id INTO scenario_id, scenario_user
            FROM scenario_conditions sc JOIN scenarios s ON sc.scenario_id = s.id
            WHERE sc.id = NEW.condition_id;

        SELECT h.user_id INTO sensor_user
            FROM sensors s JOIN houses h ON s.house_id = h.id
            WHERE s.id = NEW.sensor_id;

        IF scenario_user IS DISTINCT FROM sensor_user THEN
            RAISE EXCEPTION 'Датчик % не принадлежит пользователю сценария %', NEW.sensor_id, scenario_id;
        END IF;

        RETURN NEW;
    END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_condition_sensor_user
    BEFORE INSERT OR UPDATE ON condition_sensors
    FOR EACH ROW EXECUTE FUNCTION check_condition_sensor_user();

-- Сценарий и актуатор принадлежат одному пользователю
CREATE OR REPLACE FUNCTION check_action_actuator_user() RETURNS TRIGGER AS $$
    DECLARE
        scenario_id   BIGINT;
        scenario_user BIGINT;
        actuator_user BIGINT;
    BEGIN
        SELECT s.id, s.user_id INTO scenario_id, scenario_user
            FROM scenario_actions sa JOIN scenarios s ON sa.scenario_id = s.id
            WHERE sa.id = NEW.action_id;

        SELECT h.user_id INTO actuator_user
            FROM actuators a JOIN houses h ON a.house_id = h.id
            WHERE a.id = NEW.actuator_id;

        IF scenario_user IS DISTINCT FROM actuator_user THEN
            RAISE EXCEPTION 'Актуатор % не принадлежит пользователю действия %', NEW.actuator_id, NEW.action_id;
        END IF;

        RETURN NEW;
    END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_action_actuator_user
    BEFORE INSERT OR UPDATE ON action_actuators
    FOR EACH ROW EXECUTE FUNCTION check_action_actuator_user();

COMMIT;