# Sandbox MVP (Docker local)

Este MVP levanta un **Workspace Manager** en Node.js y un **template Angular** que se clona por usuario en contenedores aislados.

## Requisitos

- Docker Desktop o Docker Engine
- Node.js no es requerido localmente (todo corre en contenedores)

## Arranque rápido

1) Construir la imagen del template:

```
docker compose -f sandbox-mvp/docker-compose.yml build sandbox-template
```

2) Construir la imagen de OpenCode:

```
docker compose -f sandbox-mvp/docker-compose.yml build opencode-server
```

3) Levantar el manager:

```
docker compose -f sandbox-mvp/docker-compose.yml up -d workspace-manager
```

4) Crear un workspace:

```
curl -X POST http://localhost:8080/workspaces \
  -H "Content-Type: application/json" \
  -d '{"userId":"demo"}'
```

Respuesta esperada:

```
{
  "workspaceId": "demo",
  "sandboxUrl": "http://localhost:49153",
  "opencodeUrl": "http://localhost:49154",
  "status": "running"
}
```

## Notas

- El manager crea un contenedor por usuario con Angular CLI.
- El puerto externo es aleatorio y se devuelve en la respuesta.
- Para despliegue Linux, las imágenes ya son compatibles (base `node:20-alpine`).
- Para multi‑arch: `docker buildx build --platform linux/amd64,linux/arm64 ...`
