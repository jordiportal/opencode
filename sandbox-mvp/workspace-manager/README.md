# Workspace Manager (Node.js)

Servicio HTTP que provisiona sandboxes por usuario usando Docker.

## Variables de entorno

- `PORT` (default 8080)
- `STORE_PATH` (default `/data/store.json`)
- `SANDBOX_IMAGE` (default `sandbox-template:local`)
- `OPENCODE_IMAGE` (default `opencode-server:local`)
- `SANDBOX_DATA_DIR` (default `/data/sandboxes`)
- `SANDBOX_HOST_DATA_DIR` (default `/data/sandboxes`)
- `SANDBOX_MEMORY` (default `1g`)
- `SANDBOX_CPUS` (default `1`)
- `OPENCODE_MEMORY` (default `2g`)
- `OPENCODE_CPUS` (default `2`)

## Endpoints

- `POST /workspaces` `{ "userId": "demo" }`
- `GET /workspaces/:id`
- `POST /workspaces/:id/stop`
- `DELETE /workspaces/:id`
- `GET /health`
