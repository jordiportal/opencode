# Sandbox OpenCode - Imagen Unificada

Imagen Docker que contiene:
- **OpenCode** (web + server) para desarrollo asistido por IA
- **Node.js + npm** para desarrollo JavaScript/TypeScript
- **Angular CLI** para proyectos Angular
- **Python 3** con librerías de data science (pandas, numpy, matplotlib)
- **Bun** como runtime para OpenCode

## Puertos Expuestos

| Puerto | Servicio |
|--------|----------|
| 4096 | OpenCode Web UI |
| 4200 | Preview Angular (ng serve) |

## Uso

### Build de la imagen

```bash
cd sandbox-mvp
docker compose --profile build build sandbox-opencode
```

### Ejecutar manualmente

```bash
docker run -d \
  --name mi-sandbox \
  -p 4096:4096 \
  -p 4200:4200 \
  -v ./mi-proyecto:/workspace \
  sandbox-opencode:local
```

### Acceso

- **OpenCode**: http://localhost:4096
- **Preview Angular**: http://localhost:4200

## Estructura del Workspace

```
/workspace/
├── app/          # Proyecto Angular (creado automáticamente)
└── ...           # Otros archivos del usuario
```

## Herramientas Incluidas

### JavaScript/Node.js
- Node.js (via apt)
- npm (última versión)
- Angular CLI (`ng`)
- Bun runtime

### Python
- Python 3
- pip
- pandas, numpy, matplotlib
- requests
- flask, fastapi, uvicorn

## Personalización

Para añadir más herramientas, edita el `Dockerfile` y reconstruye la imagen.
