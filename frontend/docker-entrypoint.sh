#!/bin/sh
set -e

# Default backend URL (local Docker Compose)
BACKEND_URL="${BACKEND_URL:-http://backend:3001}"

echo "🔧 Configuring nginx proxy → $BACKEND_URL"

# Replace placeholder in nginx config with actual backend URL
sed -i "s|BACKEND_PLACEHOLDER|${BACKEND_URL}|g" /etc/nginx/conf.d/default.conf

echo "✅ Starting nginx..."
exec nginx -g 'daemon off;'
