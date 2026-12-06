#!/bin/sh
# Runs the database migrations (and seeds the demo data on a fresh demo database)
# before starting Apache.
set -e

if [ "${RUN_MIGRATIONS:-1}" = "1" ]; then
    tries=0
    until php bin/console dbal:run-sql -q "SELECT 1" > /dev/null 2>&1; do
        tries=$((tries + 1))
        if [ "$tries" -ge 30 ]; then
            echo "Database is not reachable, giving up." >&2
            exit 1
        fi
        echo "Waiting for the database..."
        sleep 2
    done
    php bin/console doctrine:migrations:migrate --no-interaction --allow-no-migration
    if [ "${APP_DEMO:-0}" = "1" ]; then
        php bin/console app:demo:reset --if-empty
    fi
    chown -R www-data:www-data var
fi

exec docker-php-entrypoint "$@"
