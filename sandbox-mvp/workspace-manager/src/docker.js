import { execFile } from "node:child_process"

const run = (cmd, args) =>
  new Promise((resolve, reject) => {
    execFile(cmd, args, { maxBuffer: 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) {
        err.stderr = stderr
        return reject(err)
      }
      resolve(stdout.trim())
    })
  })

const NETWORK = "sandbox-net"

const ensureNetwork = async () => {
  try {
    await run("docker", ["network", "inspect", NETWORK])
  } catch {
    await run("docker", ["network", "create", NETWORK])
  }
}

export const Docker = {
  ensureNetwork,

  inspect: async (name) => {
    try {
      const out = await run("docker", ["inspect", name])
      const data = JSON.parse(out)
      return data[0] ?? null
    } catch (err) {
      const msg = String(err?.stderr || err?.message).toLowerCase()
      if (msg.includes("no such object")) return null
      throw err
    }
  },

  start: async (name) => {
    await run("docker", ["start", name])
  },

  stop: async (name) => {
    await run("docker", ["stop", name])
  },

  remove: async (name) => {
    await run("docker", ["rm", "-f", name])
  },

  create: async ({ name, image, volume, memory, cpus, env }) => {
    const args = [
      "run",
      "-d",
      "--name",
      name,
      "--network",
      NETWORK,
      "--memory",
      memory,
      "--cpus",
      cpus,
    ]

    if (volume) args.push("-v", volume)

    if (env) {
      for (const [key, value] of Object.entries(env)) {
        args.push("-e", `${key}=${value}`)
      }
    }

    args.push(image)

    const id = await run("docker", args)
    return id
  },

  ip: async (name) => {
    const state = await Docker.inspect(name)
    return state?.NetworkSettings?.Networks?.[NETWORK]?.IPAddress ?? null
  },
}
