#!/bin/bash
set -e

# Inicializar proyecto Angular si no existe
APP_DIR="/workspace/app"
if [ ! -d "$APP_DIR" ]; then
  echo "Inicializando proyecto Angular en $APP_DIR..."
  cd /workspace
  ng new app --defaults --skip-git
  # Configurar ng serve para escuchar en 0.0.0.0 (accesible desde fuera del contenedor)
  sed -i 's/"ng serve"/"ng serve --host 0.0.0.0"/g' "$APP_DIR/package.json"
fi

# Arrancar OpenCode web (escucha en 0.0.0.0:4096)
echo "Arrancando OpenCode..."
exec bun run --cwd /app/packages/opencode --conditions=browser src/index.ts web --hostname 0.0.0.0 --port 4096
