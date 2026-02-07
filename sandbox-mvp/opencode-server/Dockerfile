FROM oven/bun:1.3.8

WORKDIR /app

COPY . .

RUN bun install

EXPOSE 4096

WORKDIR /workspace

CMD ["bun", "run", "--cwd", "/app/packages/opencode", "--conditions=browser", "src/index.ts", "web", "--hostname", "0.0.0.0", "--port", "4096"]
