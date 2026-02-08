import { create as createLocal } from "./docker-local.js"
import { create as createPortainer } from "./docker-portainer.js"

const driver = process.env.DOCKER_DRIVER || "local"
const network = process.env.SANDBOX_NETWORK || "sandbox-net"

let Docker

if (driver === "portainer") {
  const url = process.env.PORTAINER_URL
  const apiKey = process.env.PORTAINER_API_KEY
  const envId = process.env.PORTAINER_ENV_ID || "1"
  if (!url || !apiKey) {
    throw new Error("PORTAINER_URL and PORTAINER_API_KEY are required when DOCKER_DRIVER=portainer")
  }
  Docker = createPortainer(network, { url, apiKey, envId })
  console.log(`Docker driver: portainer (${url}, env ${envId})`)
} else {
  Docker = createLocal(network)
  console.log(`Docker driver: local (socket)`)
}

export { Docker }
