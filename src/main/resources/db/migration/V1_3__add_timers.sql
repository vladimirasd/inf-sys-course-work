BEGIN;

CREATE TABLE timers (
    sensor_id BIGINT PRIMARY KEY,
    reset_actuator_id BIGINT NOT NULL UNIQUE,
    update_interval BIGINT NOT NULL,
    seconds_passed BIGINT NOT NULL,
    deadline BIGINT NOT NULL,
    CONSTRAINT fk_timer_sensor FOREIGN KEY (sensor_id) REFERENCES sensors(id) ON DELETE CASCADE,
    CONSTRAINT fk_timer_actuator FOREIGN KEY (reset_actuator_id) REFERENCES actuators(id) ON DELETE CASCADE
);

COMMIT;