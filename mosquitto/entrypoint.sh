#!/bin/sh
set -e

# Проверяем, что секрет передан
if [ -z "$JWT_SECRET" ]; then
  echo "ERROR: JWT_SECRET environment variable is not set" >&2
  exit 1
fi

# Подставляем переменные окружения в шаблон
# sed "s|\${JWT_SECRET}|${JWT_SECRET}|g" /mosquitto/config/go-auth.conf.template > /mosquitto/config/go-auth.conf

# echo "Generated go-auth.conf:"
# cat /mosquitto/config/go-auth.conf

# Запускаем Mosquitto с основным конфигом
exec /usr/sbin/mosquitto -c /mosquitto/mosquitto.conf