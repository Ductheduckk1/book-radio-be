#!/bin/sh

CONTAINER_FIRST_STARTUP="/home/node/CONTAINER_FIRST_STARTUP"
if [ ! -e $CONTAINER_FIRST_STARTUP ]; then
  touch $CONTAINER_FIRST_STARTUP
  # Run migration
  echo "First time detected, running migration..."
  npx ts-node ./node_modules/typeorm/cli.js migration:run -d dist/migrations/ormconfig.migration.js
fi

node dist/main.js
