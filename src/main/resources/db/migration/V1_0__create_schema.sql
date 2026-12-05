BEGIN;

CREATE TABLE users (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   name VARCHAR(255) NOT NULL UNIQUE,
   email VARCHAR(255) NOT NULL UNIQUE,
   phone TEXT
);


CREATE TABLE houses (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   name VARCHAR(255) NOT NULL,
   user_id BIGINT NOT NULL,
   CONSTRAINT fk_house_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);


CREATE TABLE tags (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   class VARCHAR(255),
   name VARCHAR(255) NOT NULL,
   descr TEXT,
   user_id BIGINT NOT NULL,
   CONSTRAINT fk_tag_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
   CONSTRAINT uq_tag_class_name UNIQUE (class, name)
);


CREATE TABLE sensors (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   name VARCHAR(255) NOT NULL,
   jwt VARCHAR(512),
   mqtt_topic TEXT NOT NULL,
   house_id BIGINT NOT NULL,
   CONSTRAINT fk_sensor_house FOREIGN KEY (house_id) REFERENCES houses(id) ON DELETE CASCADE,
   CONSTRAINT uq_sensors_topic_house UNIQUE (mqtt_topic, house_id)
);


CREATE TABLE actuators (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   name VARCHAR(255) NOT NULL,
   jwt VARCHAR(512),
   mqtt_topic TEXT NOT NULL,
   house_id BIGINT NOT NULL,
   CONSTRAINT fk_actuator_house FOREIGN KEY (house_id) REFERENCES houses(id) ON DELETE CASCADE,
   CONSTRAINT uq_actuators_topic_house UNIQUE (mqtt_topic, house_id)
);


CREATE TABLE scenarios (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   name VARCHAR(255) NOT NULL,
   descr TEXT,
   user_id BIGINT NOT NULL,
   CONSTRAINT fk_scenario_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);


CREATE TABLE scenario_conditions (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   compiled_expression TEXT NOT NULL,
   scenario_id BIGINT NOT NULL,
   CONSTRAINT fk_condition_scenario FOREIGN KEY (scenario_id) REFERENCES scenarios(id) ON DELETE CASCADE
);


CREATE TABLE scenario_actions (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   compiled_expression TEXT NOT NULL,
   scenario_id BIGINT NOT NULL,
   CONSTRAINT fk_action_scenario FOREIGN KEY (scenario_id) REFERENCES scenarios(id) ON DELETE CASCADE
);


CREATE TABLE scenario_logs (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   scenario_id BIGINT NOT NULL,
   date_and_time BIGINT NOT NULL,
   CONSTRAINT fk_scenariolog_scenario FOREIGN KEY (scenario_id) REFERENCES scenarios(id) ON DELETE CASCADE
);

CREATE TABLE sensor_logs (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   sensor_id BIGINT NOT NULL,
   date_and_time BIGINT NOT NULL,
   val DECIMAL NOT NULL,
   CONSTRAINT fk_sensorlog_sensor FOREIGN KEY (sensor_id) REFERENCES sensors(id) ON DELETE CASCADE
);

CREATE TABLE sensor_tags (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   tag_id BIGINT NOT NULL,
   sensor_id BIGINT NOT NULL,
   CONSTRAINT fk_st_tag FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE,
   CONSTRAINT fk_st_sensor FOREIGN KEY (sensor_id) REFERENCES sensors(id) ON DELETE CASCADE,
   CONSTRAINT uq_sensor_tag UNIQUE (sensor_id, tag_id)
);


CREATE TABLE actuator_tags (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   tag_id BIGINT NOT NULL,
   actuator_id BIGINT NOT NULL,
   CONSTRAINT fk_at_tag FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE,
   CONSTRAINT fk_at_actuator FOREIGN KEY (actuator_id) REFERENCES actuators(id) ON DELETE CASCADE,
   CONSTRAINT uq_actuator_tag UNIQUE (actuator_id, tag_id)
);


CREATE TABLE scenario_tags (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   tag_id BIGINT NOT NULL,
   scenario_id BIGINT NOT NULL,
   CONSTRAINT fk_sct_tag FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE,
   CONSTRAINT fk_sct_scenario FOREIGN KEY (scenario_id) REFERENCES scenarios(id) ON DELETE CASCADE,
   CONSTRAINT uq_scenario_tag UNIQUE (scenario_id, tag_id)
);


CREATE TABLE action_actuators (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   action_id BIGINT NOT NULL,
   actuator_id BIGINT NOT NULL,
   num INTEGER,
   CONSTRAINT fk_aa_action FOREIGN KEY (action_id) REFERENCES scenario_actions(id) ON DELETE CASCADE,
   CONSTRAINT fk_aa_actuator FOREIGN KEY (actuator_id) REFERENCES actuators(id) ON DELETE CASCADE
);


CREATE TABLE condition_sensors (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   condition_id BIGINT NOT NULL,
   sensor_id BIGINT NOT NULL,
   num INTEGER,
   CONSTRAINT fk_cd_condition FOREIGN KEY (condition_id) REFERENCES scenario_conditions(id) ON DELETE CASCADE,
   CONSTRAINT fk_cd_sensor FOREIGN KEY (sensor_id) REFERENCES sensors(id) ON DELETE CASCADE
);


-- Устройства конкретного дома для отображения схемы
CREATE INDEX IF NOT EXISTS idx_sensors_house_id   ON sensors   (house_id);
CREATE INDEX IF NOT EXISTS idx_actuators_house_id ON actuators (house_id);

-- Поиск устройства по MQTT-топику при обработке входящего сообщения
CREATE INDEX IF NOT EXISTS idx_sensors_mqtt_topic   ON sensors   (mqtt_topic);
CREATE INDEX IF NOT EXISTS idx_actuators_mqtt_topic ON actuators (mqtt_topic);

-- Добавление сценариев
CREATE INDEX IF NOT EXISTS idx_scenarios_user_id            ON scenarios (user_id);
CREATE INDEX IF NOT EXISTS idx_scenario_conditions_scenario ON scenario_conditions (scenario_id);
CREATE INDEX IF NOT EXISTS idx_scenario_actions_scenario    ON scenario_actions    (scenario_id);
CREATE INDEX IF NOT EXISTS idx_condition_sensors_condition  ON condition_sensors (condition_id);
CREATE INDEX IF NOT EXISTS idx_action_actuators_action      ON action_actuators  (action_id);

COMMIT;