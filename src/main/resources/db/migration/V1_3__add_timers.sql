BEGIN;

CREATE TABLE timers (
    sensor_id BIGINT PRIMARY KEY,
    update_interval BIGINT NOT NULL,
    seconds_passed BIGINT NOT NULL,
    deadline BIGINT NOT NULL,
    CONSTRAINT fk_timer_sensor FOREIGN KEY (sensor_id) REFERENCES sensors(id) ON DELETE CASCADE
);

COMMIT;