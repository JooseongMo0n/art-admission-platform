#!/bin/sh

echo "Running database migrations..."
npx prisma migrate deploy || echo "Migration skipped (database may already be up to date)"

echo "Starting application..."
exec node index.js
