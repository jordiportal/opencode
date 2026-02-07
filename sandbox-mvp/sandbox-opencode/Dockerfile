# Imagen unificada: OpenCode + Node/Angular + Python
FROM oven/bun:1.3.8

# Instalar Node.js, npm, Python y herramientas de build
RUN apt-get update && apt-get install -y \
    curl \
    git \
    nodejs \
    npm \
    python3 \
    python3-pip \
    python3-venv \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Actualizar npm y instalar Angular CLI globalmente
RUN npm install -g npm@latest @angular/cli

# Instalar librerías Python comunes
RUN pip3 install --break-system-packages \
    pandas \
    numpy \
    matplotlib \
    requests \
    flask \
    fastapi \
    uvicorn

# Copiar el código de OpenCode
WORKDIR /app
COPY . .

# Instalar dependencias de OpenCode
RUN bun install

# Crear directorio de workspace
RUN mkdir -p /workspace

# Exponer puertos: OpenCode (4096) y preview Angular (4200)
EXPOSE 4096 4200

WORKDIR /workspace

# Script de inicio
COPY sandbox-mvp/sandbox-opencode/start.sh /start.sh
RUN chmod +x /start.sh

ENV OPENCODE_WEB_SHIM=1

CMD ["/start.sh"]
