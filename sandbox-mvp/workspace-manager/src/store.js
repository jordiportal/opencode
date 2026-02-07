import { promises as fs } from "node:fs"
import path from "node:path"

const ensureDir = async (file) => {
  await fs.mkdir(path.dirname(file), { recursive: true })
}

const readJson = async (file) => {
  try {
    const data = await fs.readFile(file, "utf-8")
    return JSON.parse(data)
  } catch (err) {
    if (err?.code === "ENOENT") return { workspaces: {} }
    throw err
  }
}

const writeJson = async (file, data) => {
  await ensureDir(file)
  await fs.writeFile(file, JSON.stringify(data, null, 2))
}

export const Store = (file) => {
  const load = async () => {
    const data = await readJson(file)
    if (!data.workspaces) data.workspaces = {}
    return data
  }

  const save = async (data) => {
    await writeJson(file, data)
  }

  return { load, save }
}
