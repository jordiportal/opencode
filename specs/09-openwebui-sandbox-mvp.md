# OpenWebUI Sandbox MVP (Docker local)

## Objetivo

Permitir que cada usuario tenga un entorno de desarrollo aislado en Docker con un stack fijo (Node.js + Angular) y una URL de preview única. El MVP se integra con OpenWebUI mediante un enlace externo.

## Alcance del MVP

- Un **Workspace Manager** en Node.js que provisiona contenedores por usuario.
- Un **sandbox template** con stack fijo (Angular).
- Un **OpenCode web+server** por usuario, enlazado al workspace.
- **Preview URL** por usuario basada en puerto local.
- **Persistencia básica** opcional vía volumen.
- Sin SSO/JWT ni subdominios en esta fase.

## Componentes

### 1) Workspace Manager (Node.js)

Servicio HTTP responsable del ciclo de vida de workspaces.

**Endpoints:**

- `POST /workspaces` → crea o recupera sandbox por `userId`
- `GET /workspaces/:id` → estado y URL
- `POST /workspaces/:id/stop` → detiene sandbox
- `DELETE /workspaces/:id` → elimina sandbox

**Estado mínimo:**

- `workspaceId`, `userId`, `containerId`, `status`, `port`, `createdAt`, `lastSeen`

**Reglas:**

- Un contenedor por usuario.
- Si existe activo, se reutiliza.
- Asignación de puerto local aleatorio.

### 2) Sandbox Template (Node.js + Angular)

Plantilla fija para todos los usuarios:

- Angular CLI
- `npm run dev` o `ng serve` expone `http://0.0.0.0:4200`
- Scripts: `dev`, `build`, `preview`

### 3) Docker local

Arranque de sandboxes con límites de recursos:

- `--memory=1g --cpus=1`
- `--cap-drop=ALL`

## Flujo (MVP)

1. OpenWebUI llama `POST /workspaces` con `userId`.
2. Manager busca si existe workspace activo.
3. Si no existe, crea contenedor:
   - Nombre: `sandbox_<userId>`
   - Puerto interno fijo `4200`
   - Puerto externo aleatorio
   - Volumen opcional `/workspace`
4. Levanta un contenedor OpenCode por usuario con el mismo volumen.
5. Devuelve URLs: `sandboxUrl` y `opencodeUrl`.
6. OpenWebUI abre la URL del sandbox o la UI de OpenCode.

## Seguridad mínima

- Límites CPU/MEM por contenedor.
- Capabilities reducidas.
- Red por defecto.
- Cleanup manual o por endpoint.

## Estructura propuesta (MVP)

```
specs/09-openwebui-sandbox-mvp.md
sandbox-mvp/
  docker-compose.yml
  workspace-manager/
    package.json
    src/server.js
    src/docker.js
    src/store.js
    Dockerfile
  sandbox-template/
    Dockerfile
    package.json
    src/...
  opencode-server/
    Dockerfile
```

## Detalles técnicos: Workspace Manager

**Creación del contenedor:**

- `docker run -d`
- `--name sandbox_<userId>`
- `-p <hostPort>:4200`
- `--memory 1g --cpus 1`
- `--cap-drop=ALL`
- `-v ./data/<userId>:/workspace` (opcional)
- Imagen: `sandbox-template:local`

**Health check:**

- Esperar `GET http://localhost:<port>/` hasta `200 OK`.

## Integración con OpenWebUI

MVP: OpenWebUI consume el Manager y abre la URL.

- No hay iframe ni SSO en esta fase.

## Siguientes pasos (post-MVP)

- SSO/JWT entre OpenWebUI y Manager.
- Subdominios por usuario (Traefik/Nginx).
- Auto‑apagado por inactividad.
- Pre‑warm de sandboxes.
- Persistencia con snapshots.
