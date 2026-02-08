const api = (base, key, envId) => {
  const docker = `${base}/api/endpoints/${envId}/docker`

  const request = async (method, path, body) => {
    const opts = {
      method,
      headers: {
        "X-API-Key": key,
        "Content-Type": "application/json",
      },
    }
    if (body) opts.body = JSON.stringify(body)
    const res = await fetch(`${docker}${path}`, opts)
    if (!res.ok && res.status !== 404 && res.status !== 304) {
      const text = await res.text().catch(() => "")
      throw new Error(`Portainer ${method} ${path}: ${res.status} ${text}`)
    }
    return res
  }

  return { request, docker }
}

export const create = (network, { url, apiKey, envId }) => {
  const { request } = api(url, apiKey, envId)

  const ensureNetwork = async () => {
    const res = await request("GET", `/networks?filters=${encodeURIComponent(JSON.stringify({ name: [network] }))}`)
    const nets = await res.json()
    if (nets.some((n) => n.Name === network)) return
    await request("POST", "/networks/create", { Name: network, Driver: "bridge" })
  }

  return {
    ensureNetwork,

    inspect: async (name) => {
      // List containers filtered by name
      const res = await request("GET", `/containers/json?all=true&filters=${encodeURIComponent(JSON.stringify({ name: [`^/${name}$`] }))}`)
      const list = await res.json()
      const container = list.find((c) => c.Names?.some((n) => n === `/${name}`))
      if (!container) return null

      const detail = await request("GET", `/containers/${container.Id}/json`)
      return await detail.json()
    },

    start: async (name) => {
      const info = await inspectByName(request, name)
      if (!info) throw new Error(`Container ${name} not found`)
      await request("POST", `/containers/${info.Id}/start`)
    },

    stop: async (name) => {
      const info = await inspectByName(request, name)
      if (!info) throw new Error(`Container ${name} not found`)
      await request("POST", `/containers/${info.Id}/stop`)
    },

    remove: async (name) => {
      const info = await inspectByName(request, name)
      if (!info) return
      await request("DELETE", `/containers/${info.Id}?force=true`)
    },

    create: async ({ name, image, volume, memory, cpus, env }) => {
      const config = {
        Image: image,
        Env: env ? Object.entries(env).map(([k, v]) => `${k}=${v}`) : [],
        HostConfig: {
          Memory: parseMemory(memory),
          NanoCpus: Math.round(Number(cpus) * 1e9),
          NetworkMode: network,
          Binds: volume ? [volume] : [],
        },
      }

      const res = await request("POST", `/containers/create?name=${encodeURIComponent(name)}`, config)
      const data = await res.json()
      await request("POST", `/containers/${data.Id}/start`)
      return data.Id
    },

    ip: async (name) => {
      const info = await inspectByName(request, name)
      return info?.NetworkSettings?.Networks?.[network]?.IPAddress ?? null
    },

    // Extra: test connection to Portainer
    test: async () => {
      const res = await fetch(`${url}/api/endpoints/${envId}/docker/info`, {
        headers: { "X-API-Key": apiKey },
      })
      if (!res.ok) throw new Error(`Portainer connection failed: ${res.status}`)
      return await res.json()
    },
  }
}

async function inspectByName(request, name) {
  const res = await request("GET", `/containers/json?all=true&filters=${encodeURIComponent(JSON.stringify({ name: [`^/${name}$`] }))}`)
  const list = await res.json()
  const container = list.find((c) => c.Names?.some((n) => n === `/${name}`))
  if (!container) return null
  const detail = await request("GET", `/containers/${container.Id}/json`)
  return await detail.json()
}

function parseMemory(str) {
  const m = String(str).match(/^(\d+(?:\.\d+)?)\s*(g|m|k)?b?$/i)
  if (!m) return 4 * 1024 * 1024 * 1024
  const val = Number(m[1])
  const unit = (m[2] || "b").toLowerCase()
  if (unit === "g") return Math.round(val * 1024 * 1024 * 1024)
  if (unit === "m") return Math.round(val * 1024 * 1024)
  if (unit === "k") return Math.round(val * 1024)
  return Math.round(val)
}
