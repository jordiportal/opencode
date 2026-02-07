import http from "node:http"

const hop = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
])

const strip = new Set([
  "content-security-policy",
  "content-security-policy-report-only",
  "x-frame-options",
])

const filtered = (raw) => {
  const out = {}
  for (const [k, v] of Object.entries(raw)) {
    const lower = k.toLowerCase()
    if (!hop.has(lower) && !strip.has(lower)) out[k] = v
  }
  return out
}

export const proxy = (req, res, target) =>
  new Promise((resolve) => {
    const url = new URL(target)
    const opts = {
      hostname: url.hostname,
      port: url.port,
      path: req.url,
      method: req.method,
      headers: {
        ...filtered(req.headers),
        host: `${url.hostname}:${url.port}`,
      },
    }

    const upstream = http.request(opts, (upRes) => {
      res.writeHead(upRes.statusCode, filtered(upRes.headers))
      upRes.pipe(res)
      upRes.on("end", resolve)
    })

    upstream.on("error", (err) => {
      if (!res.headersSent) {
        res.writeHead(502, { "Content-Type": "application/json" })
        res.end(JSON.stringify({ error: "sandbox unavailable", detail: err.message }))
      }
      resolve()
    })

    req.pipe(upstream)
  })

export const proxyWs = (req, socket, head, target) => {
  const url = new URL(target)
  const opts = {
    hostname: url.hostname,
    port: url.port,
    path: req.url,
    method: "GET",
    headers: {
      ...req.headers,
      host: `${url.hostname}:${url.port}`,
    },
  }

  const upstream = http.request(opts)

  upstream.on("upgrade", (_upRes, upSocket, upHead) => {
    socket.write(
      "HTTP/1.1 101 Switching Protocols\r\n" +
        "Upgrade: websocket\r\n" +
        "Connection: Upgrade\r\n" +
        Object.entries(_upRes.headers)
          .filter(([k]) => !["upgrade", "connection"].includes(k.toLowerCase()))
          .map(([k, v]) => `${k}: ${v}`)
          .join("\r\n") +
        "\r\n\r\n",
    )
    if (upHead.length) socket.write(upHead)
    upSocket.pipe(socket)
    socket.pipe(upSocket)
  })

  upstream.on("error", () => {
    socket.end()
  })

  upstream.end(head)
}
