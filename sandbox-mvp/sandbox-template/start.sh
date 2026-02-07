#!/bin/sh
set -e

APP_DIR="/workspace/app"

if [ ! -d "$APP_DIR" ]; then
  mkdir -p "$APP_DIR"
  npx -y @angular/cli new app --defaults --skip-git --directory app
fi

cd "$APP_DIR"

if [ ! -d "node_modules" ]; then
  npm install
fi

npm run start -- --host 0.0.0.0 --port 4200
