BEGIN;

ALTER TABLE tags DROP CONSTRAINT uq_tag_class_name;
ALTER TABLE tags ADD CONSTRAINT uq_tag_user_class_name UNIQUE (user_id, class, name);

COMMIT;