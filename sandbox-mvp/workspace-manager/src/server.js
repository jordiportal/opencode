import http from "node:http"
import { Docker } from "./docker.js"
import { Store } from "./store.js"
import { proxy, proxyWs } from "./proxy.js"
import { html as dashboard } from "./dashboard.js"

const port = Number(process.env.PORT || 8080)
const store = Store(process.env.STORE_PATH || "/data/store.json")
const image = process.env.SANDBOX_IMAGE || "sandbox-opencode:local"
const dataDir = process.env.SANDBOX_DATA_DIR || "/data/sandboxes"
const hostDataDir = process.env.SANDBOX_HOST_DATA_DIR || dataDir
const memory = process.env.SANDBOX_MEMORY || "4g"
const cpus = process.env.SANDBOX_CPUS || "2"
const domain = process.env.SANDBOX_DOMAIN || ""
const protocol = process.env.SANDBOX_PROTOCOL || (domain ? "https" : "http")

const json = (res, status, data) => {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
  })
  res.end(JSON.stringify(data))
}

const readBody = (req) =>
  new Promise((resolve, reject) => {
    const chunks = []
    req.on("data", (chunk) => chunks.push(chunk))
    req.on("end", () => {
      if (!chunks.length) return resolve({})
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf-8")))
      } catch (err) {
        reject(err)
      }
    })
    req.on("error", reject)
  })

const safe = (id) => id.replace(/[^a-zA-Z0-9_-]/g, "-")

// ─── URL builders ───

const sandboxUrl = (id, suffix) => {
  const sub = suffix ? `${id}-${suffix}` : id
  if (domain) return `${protocol}://${sub}.${domain}`
  return `http://${sub}.localhost:${port}`
}

const dashboardUrl = () => {
  if (domain) return `${protocol}://admin.${domain}`
  return `http://localhost:${port}`
}

// ─── Subdomain parsing ───
// Supports both *.localhost (dev) and *.sandbox.domain.com (prod)
//
// demo.localhost           → { id: "demo", type: "opencode", port: 4096 }
// demo.sandbox.domain.com  → { id: "demo", type: "opencode", port: 4096 }
// demo-preview.*           → { id: "demo", type: "preview",  port: 4200 }
// demo-3000.*              → { id: "demo", type: "custom",   port: 3000 }
// admin.*                  → null (dashboard)
// localhost / domain       → null (dashboard)

const parseHost = (req) => {
  const host = (req.headers.host || "").split(":")[0]

  let sub = null

  // Production: *.domain.com
  if (domain && host.endsWith(`.${domain}`)) {
    sub = host.slice(0, -(domain.length + 1))
  }
  // Development: *.localhost
  else if (host.endsWith(".localhost")) {
    sub = host.replace(/\.localhost$/, "")
  }

  if (!sub) return null
  if (sub === "admin") return null

  if (sub.endsWith("-preview")) {
    return { id: sub.replace(/-preview$/, ""), type: "preview", port: 4200 }
  }

  const custom = sub.match(/^(.+)-(\d+)$/)
  if (custom && Number(custom[2]) > 0) {
    return { id: custom[1], type: "custom", port: Number(custom[2]) }
  }

  return { id: sub, type: "opencode", port: 4096 }
}

// ─── Sandbox lifecycle ───

const ensureWorkspace = async (userId) => {
  const id = safe(userId)
  const name = `sandbox_${id}`
  const volume = `${hostDataDir}/${id}:/workspace`

  const state = await Docker.inspect(name)
  if (!state) {
    await Docker.create({
      name,
      image,
      volume,
      memory,
      cpus,
      env: { OPENCODE_WEB_SHIM: "1" },
    })
  }
  if (state?.State?.Status && state.State.Status !== "running") {
    await Docker.start(name)
  }

  const ip = await Docker.ip(name)
  const next = await Docker.inspect(name)

  return {
    id,
    name,
    ip,
    status: next?.State?.Status,
  }
}

// ─── HTTP server ───

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    })
    return res.end()
  }

  try {
    const sub = parseHost(req)

    // ── Subdomain → proxy directly to sandbox ──
    if (sub) {
      const data = await store.load()
      const ws = data.workspaces[sub.id]
      if (!ws || ws.status !== "running" || !ws.ip) {
        res.writeHead(503, { "Content-Type": "text/html; charset=utf-8" })
        return res.end(`<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Sandbox no disponible</title>
<style>body{font-family:system-ui;background:#0f1117;color:#e4e6f0;display:flex;align-items:center;justify-content:center;height:100vh;margin:0}
.box{text-align:center;padding:40px}.btn{display:inline-block;margin-top:16px;padding:10px 20px;background:#6c7ee1;color:#fff;border-radius:8px;text-decoration:none;font-size:14px}</style>
</head><body><div class="box"><h2>Sandbox "${sub.id}" no disponible</h2>
<p>El sandbox no existe o no esta ejecutandose.</p>
<a class="btn" href="${dashboardUrl()}">Ir al Dashboard</a></div></body></html>`)
      }

      const allowed = new Set([4096, 4200, ...(ws.ports || [])])
      if (!allowed.has(sub.port)) {
        return json(res, 403, { error: `port ${sub.port} not published for this sandbox` })
      }

      const target = `http://${ws.ip}:${sub.port}`
      return await proxy(req, res, target)
    }

    // ── Dashboard (main domain) ──
    if (req.url === "/" || req.url === "/index.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
      return res.end(dashboard(dashboardUrl()))
    }

    // ── API routes ──
    if (req.url === "/api/health") return json(res, 200, { ok: true })

    // Settings
    if (req.method === "GET" && req.url === "/api/settings") {
      const data = await store.load()
      const settings = data.settings || {}
      // Never expose the API key fully
      if (settings.portainerApiKey) {
        settings.portainerApiKey = settings.portainerApiKey.slice(0, 8) + "..."
      }
      return json(res, 200, {
        driver: process.env.DOCKER_DRIVER || "local",
        domain: domain || null,
        protocol,
        image,
        memory,
        cpus,
        ...settings,
      })
    }

    if (req.method === "POST" && req.url === "/api/settings") {
      const body = await readBody(req)
      const data = await store.load()
      data.settings = { ...(data.settings || {}), ...body }
      await store.save(data)
      return json(res, 200, { ok: true })
    }

    if (req.method === "POST" && req.url === "/api/settings/test") {
      if (Docker.test) {
        const info = await Docker.test()
        return json(res, 200, {
          ok: true,
          server: info.Name,
          containers: info.Containers,
          images: info.Images,
        })
      }
      return json(res, 200, { ok: true, driver: "local" })
    }

    // Workspaces
    if (req.method === "GET" && req.url === "/api/workspaces") {
      const data = await store.load()
      return json(res, 200, data)
    }

    if (req.method === "POST" && req.url === "/api/workspaces") {
      const body = await readBody(req)
      if (!body.userId) return json(res, 400, { error: "userId is required" })

      const ports = (body.ports || []).filter((p) => Number.isInteger(p) && p > 0 && p < 65536)

      const workspace = await ensureWorkspace(body.userId)
      const data = await store.load()
      const existing = data.workspaces[workspace.id]
      data.workspaces[workspace.id] = {
        workspaceId: workspace.id,
        userId: body.userId,
        containerId: workspace.name,
        ip: workspace.ip,
        status: workspace.status,
        ports: ports.length ? ports : (existing?.ports || []),
        createdAt: existing?.createdAt || Date.now(),
        lastSeen: Date.now(),
      }
      await store.save(data)

      const extra = (data.workspaces[workspace.id].ports || []).map((p) => ({
        port: p,
        url: sandboxUrl(workspace.id, p),
      }))

      return json(res, 200, {
        workspaceId: workspace.id,
        status: "running",
        opencodeUrl: sandboxUrl(workspace.id),
        previewUrl: sandboxUrl(workspace.id, "preview"),
        extraPorts: extra,
      })
    }

    if (req.method === "POST" && req.url?.match(/^\/api\/workspaces\/[^/]+\/ports$/)) {
      const id = req.url.split("/")[3]
      const body = await readBody(req)
      const data = await store.load()
      const ws = data.workspaces[id]
      if (!ws) return json(res, 404, { error: "not found" })

      const ports = (body.ports || []).filter((p) => Number.isInteger(p) && p > 0 && p < 65536)
      ws.ports = ports
      ws.lastSeen = Date.now()
      await store.save(data)

      const extra = ports.map((p) => ({ port: p, url: sandboxUrl(id, p) }))
      return json(res, 200, { ...ws, extraPorts: extra })
    }

    if (req.method === "GET" && req.url?.match(/^\/api\/workspaces\/[^/]+$/)) {
      const id = req.url.split("/")[3]
      const data = await store.load()
      const ws = data.workspaces[id]
      if (!ws) return json(res, 404, { error: "not found" })
      return json(res, 200, ws)
    }

    if (req.method === "POST" && req.url?.match(/^\/api\/workspaces\/[^/]+\/start$/)) {
      const id = req.url.split("/")[3]
      const data = await store.load()
      const ws = data.workspaces[id]
      if (!ws) return json(res, 404, { error: "not found" })
      await Docker.start(ws.containerId)
      const ip = await Docker.ip(ws.containerId)
      ws.ip = ip
      ws.status = "running"
      ws.lastSeen = Date.now()
      await store.save(data)
      return json(res, 200, ws)
    }

    if (req.method === "POST" && req.url?.match(/^\/api\/workspaces\/[^/]+\/stop$/)) {
      const id = req.url.split("/")[3]
      const data = await store.load()
      const ws = data.workspaces[id]
      if (!ws) return json(res, 404, { error: "not found" })
      await Docker.stop(ws.containerId)
      ws.status = "stopped"
      ws.ip = null
      ws.lastSeen = Date.now()
      await store.save(data)
      return json(res, 200, ws)
    }

    if (req.method === "DELETE" && req.url?.match(/^\/api\/workspaces\/[^/]+$/)) {
      const id = req.url.split("/")[3]
      const data = await store.load()
      const ws = data.workspaces[id]
      if (!ws) return json(res, 404, { error: "not found" })
      await Docker.remove(ws.containerId)
      delete data.workspaces[id]
      await store.save(data)
      return json(res, 200, { ok: true })
    }

    return json(res, 404, { error: "not found" })
  } catch (err) {
    console.error("Request error:", err)
    if (!res.headersSent) return json(res, 500, { error: err.message || "server error" })
  }
})

// ── WebSocket upgrade ──

server.on("upgrade", async (req, socket, head) => {
  const sub = parseHost(req)
  if (!sub) return socket.end()

  const data = await store.load()
  const ws = data.workspaces[sub.id]
  if (!ws || ws.status !== "running" || !ws.ip) return socket.end()

  const target = `http://${ws.ip}:${sub.port}`
  proxyWs(req, socket, head, target)
})

// ── Boot ──

await Docker.ensureNetwork()
console.log(`Sandbox Manager listening on :${port}`)
if (domain) {
  console.log(`Dashboard:  ${protocol}://admin.${domain}`)
  console.log(`Sandboxes:  ${protocol}://{id}.${domain}`)
  console.log(`Previews:   ${protocol}://{id}-preview.${domain}`)
} else {
  console.log(`Dashboard:  http://localhost:${port}`)
  console.log(`Sandboxes:  http://{id}.localhost:${port}`)
  console.log(`Previews:   http://{id}-preview.localhost:${port}`)
}
server.listen(port)
