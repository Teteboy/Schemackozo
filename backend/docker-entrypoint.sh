#!/bin/sh
set -e

# Run database migrations before starting the application.
# This runs automatically every time the container starts.
echo "Running Knex migrations..."
npx tsx ./node_modules/knex/bin/cli.js migrate:latest

# Execute the original container command (e.g., node dist/server.js)
exec "$@"
