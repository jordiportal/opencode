export const html = (baseUrl) => `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sandbox Manager</title>
<style>
  :root {
    --bg: #0f1117;
    --surface: #1a1d27;
    --surface2: #242836;
    --border: #2e3345;
    --text: #e4e6f0;
    --text-dim: #8b8fa3;
    --accent: #6c7ee1;
    --accent-hover: #8190f0;
    --green: #4ade80;
    --red: #f87171;
    --yellow: #fbbf24;
    --radius: 10px;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
  }
  .header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 20px 32px; border-bottom: 1px solid var(--border); background: var(--surface);
  }
  .header h1 { font-size: 20px; font-weight: 600; display: flex; align-items: center; gap: 10px; }
  .header h1 span { color: var(--accent); }
  .tabs { display: flex; gap: 0; border-bottom: 1px solid var(--border); padding: 0 32px; background: var(--surface); }
  .tab {
    padding: 12px 20px; font-size: 13px; font-weight: 500; color: var(--text-dim);
    cursor: pointer; border-bottom: 2px solid transparent; transition: all .15s;
  }
  .tab:hover { color: var(--text); }
  .tab.active { color: var(--accent); border-bottom-color: var(--accent); }
  .stats { display: flex; gap: 24px; font-size: 13px; color: var(--text-dim); }
  .stats .val { color: var(--text); font-weight: 600; font-size: 15px; }
  .toolbar { display: flex; align-items: center; gap: 12px; padding: 16px 32px; }
  .toolbar input[type=text] {
    flex: 1; max-width: 320px; padding: 10px 14px; background: var(--surface);
    border: 1px solid var(--border); border-radius: var(--radius); color: var(--text);
    font-size: 14px; outline: none; transition: border-color .2s;
  }
  .toolbar input:focus { border-color: var(--accent); }
  .toolbar input::placeholder { color: var(--text-dim); }
  .btn {
    padding: 10px 18px; border-radius: var(--radius); border: none; font-size: 13px;
    font-weight: 500; cursor: pointer; transition: all .15s; display: inline-flex; align-items: center; gap: 6px;
  }
  .btn-primary { background: var(--accent); color: #fff; }
  .btn-primary:hover { background: var(--accent-hover); }
  .btn-sm { padding: 6px 12px; font-size: 12px; }
  .btn-ghost { background: transparent; color: var(--text-dim); border: 1px solid var(--border); }
  .btn-ghost:hover { background: var(--surface2); color: var(--text); }
  .btn-danger { background: transparent; color: var(--red); border: 1px solid var(--border); }
  .btn-danger:hover { background: rgba(248,113,113,.1); }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); gap: 16px; padding: 0 32px 32px; }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; transition: border-color .2s; }
  .card:hover { border-color: var(--accent); }
  .card-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
  .card-title { font-size: 15px; font-weight: 600; display: flex; align-items: center; gap: 8px; }
  .badge { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .5px; }
  .badge-running { background: rgba(74,222,128,.12); color: var(--green); }
  .badge-stopped { background: rgba(248,113,113,.12); color: var(--red); }
  .dot { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
  .dot-running { background: var(--green); }
  .dot-stopped { background: var(--red); }
  .info { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 16px; }
  .info-item { font-size: 12px; color: var(--text-dim); }
  .info-item strong { color: var(--text); font-weight: 500; display: block; margin-top: 2px; font-size: 13px; }
  .links { display: flex; gap: 8px; margin-bottom: 14px; }
  .link-btn {
    flex: 1; text-align: center; padding: 8px; background: var(--surface2);
    border: 1px solid var(--border); border-radius: 8px; color: var(--accent);
    text-decoration: none; font-size: 12px; font-weight: 500; transition: all .15s;
  }
  .link-btn:hover { background: var(--accent); color: #fff; border-color: var(--accent); }
  .link-btn.disabled { opacity: .4; pointer-events: none; }
  .ports { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
  .port-tag {
    display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px;
    background: var(--surface2); border: 1px solid var(--border); border-radius: 6px;
    font-size: 11px; color: var(--text-dim); text-decoration: none; transition: all .15s;
  }
  .port-tag:hover { color: var(--accent); border-color: var(--accent); }
  .port-tag .remove { cursor: pointer; color: var(--red); margin-left: 2px; font-weight: bold; opacity: .6; }
  .port-tag .remove:hover { opacity: 1; }
  .add-port {
    display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px;
    background: transparent; border: 1px dashed var(--border); border-radius: 6px;
    font-size: 11px; color: var(--text-dim); cursor: pointer; transition: all .15s;
  }
  .add-port:hover { border-color: var(--accent); color: var(--accent); }
  .port-input { width: 70px; padding: 3px 6px; background: var(--bg); border: 1px solid var(--accent); border-radius: 4px; color: var(--text); font-size: 11px; outline: none; }
  .actions { display: flex; gap: 8px; justify-content: flex-end; padding-top: 12px; border-top: 1px solid var(--border); }
  .empty { text-align: center; padding: 60px 32px; color: var(--text-dim); }
  .empty svg { margin-bottom: 16px; opacity: .4; }
  .empty h3 { color: var(--text); margin-bottom: 8px; }
  .toast {
    position: fixed; bottom: 24px; right: 24px; padding: 12px 20px;
    background: var(--surface2); border: 1px solid var(--border); border-radius: var(--radius);
    font-size: 13px; transform: translateY(80px); opacity: 0; transition: all .3s; z-index: 100;
  }
  .toast.show { transform: translateY(0); opacity: 1; }
  .toast.error { border-color: var(--red); color: var(--red); }
  .toast.success { border-color: var(--green); color: var(--green); }
  .page { display: none; }
  .page.active { display: block; }
  /* Settings */
  .settings { max-width: 640px; padding: 24px 32px; }
  .field { margin-bottom: 20px; }
  .field label { display: block; font-size: 12px; color: var(--text-dim); margin-bottom: 6px; font-weight: 500; text-transform: uppercase; letter-spacing: .5px; }
  .field input, .field select {
    width: 100%; padding: 10px 14px; background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius); color: var(--text); font-size: 14px; outline: none;
  }
  .field input:focus, .field select:focus { border-color: var(--accent); }
  .field .hint { font-size: 11px; color: var(--text-dim); margin-top: 4px; }
  .field-row { display: flex; gap: 12px; }
  .field-row .field { flex: 1; }
  .section-title { font-size: 14px; font-weight: 600; color: var(--text); margin: 24px 0 12px; padding-top: 16px; border-top: 1px solid var(--border); }
  .section-title:first-child { border-top: none; margin-top: 0; padding-top: 0; }
  .test-result { padding: 10px 14px; border-radius: var(--radius); font-size: 12px; margin-top: 8px; }
  .test-ok { background: rgba(74,222,128,.1); color: var(--green); border: 1px solid rgba(74,222,128,.2); }
  .test-fail { background: rgba(248,113,113,.1); color: var(--red); border: 1px solid rgba(248,113,113,.2); }
</style>
</head>
<body>

<div class="header">
  <h1>
    <svg width="22" height="22" fill="none" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="18" rx="3" stroke="currentColor" stroke-width="1.5"/><path d="M7 8l4 4-4 4M13 16h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <span>Sandbox</span> Manager
  </h1>
  <div class="stats">
    <div>Total <div class="val" id="stat-total">-</div></div>
    <div>Running <div class="val" id="stat-running">-</div></div>
    <div>Stopped <div class="val" id="stat-stopped">-</div></div>
  </div>
</div>

<div class="tabs">
  <div class="tab active" onclick="showPage('sandboxes')">Sandboxes</div>
  <div class="tab" onclick="showPage('settings')">Settings</div>
</div>

<!-- Sandboxes page -->
<div class="page active" id="page-sandboxes">
  <div class="toolbar">
    <input type="text" id="userId" placeholder="ID del usuario (ej: demo, user1...)" />
    <button class="btn btn-primary" onclick="create()">
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      Crear Sandbox
    </button>
    <button class="btn btn-ghost" onclick="refresh()">Actualizar</button>
  </div>
  <div class="grid" id="grid"></div>
</div>

<!-- Settings page -->
<div class="page" id="page-settings">
  <div class="settings">
    <div class="section-title" style="border-top:none;margin-top:0;padding-top:0">Conexion Docker</div>
    <div class="field">
      <label>Driver</label>
      <select id="s-driver" disabled><option value="local">Local (socket)</option><option value="portainer">Portainer API</option></select>
      <div class="hint">Configurado via variable DOCKER_DRIVER (no editable en runtime)</div>
    </div>
    <div class="field" id="portainer-fields" style="display:none">
      <label>Portainer URL</label>
      <input id="s-portainer-url" type="text" placeholder="https://mi-servidor:9443" />
    </div>
    <div class="field-row" id="portainer-fields2" style="display:none">
      <div class="field">
        <label>API Key</label>
        <input id="s-portainer-key" type="password" placeholder="ptr_xxxxxxxxxxxx" />
      </div>
      <div class="field">
        <label>Environment ID</label>
        <input id="s-portainer-env" type="text" value="1" />
      </div>
    </div>
    <div id="portainer-test-area" style="display:none">
      <button class="btn btn-ghost btn-sm" onclick="testConnection()">Test conexion</button>
      <div id="test-result"></div>
    </div>

    <div class="section-title">Dominio</div>
    <div class="field">
      <label>Dominio base</label>
      <input id="s-domain" type="text" placeholder="sandbox.midominio.com" />
      <div class="hint">Los sandboxes seran accesibles en {id}.sandbox.midominio.com. Dejar vacio para modo local (.localhost)</div>
    </div>
    <div class="field">
      <label>Protocolo</label>
      <select id="s-protocol"><option value="http">HTTP</option><option value="https">HTTPS (Let's Encrypt)</option></select>
    </div>

    <div class="section-title">Sandbox</div>
    <div class="field">
      <label>Imagen</label>
      <input id="s-image" type="text" placeholder="sandbox-opencode:local" />
    </div>
    <div class="field-row">
      <div class="field">
        <label>Memoria</label>
        <input id="s-memory" type="text" placeholder="4g" />
      </div>
      <div class="field">
        <label>CPUs</label>
        <input id="s-cpus" type="text" placeholder="2" />
      </div>
    </div>

    <div style="margin-top:24px">
      <button class="btn btn-primary" onclick="saveSettings()">Guardar</button>
    </div>
  </div>
</div>

<div class="toast" id="toast"></div>

<script>
const API = window.location.origin + "/api";
let workspaces = {};
let settings = {};

function toast(msg, type) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.className = "toast show" + (type === "error" ? " error" : type === "success" ? " success" : "");
  setTimeout(() => el.className = "toast", 3000);
}

function showPage(name) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.getElementById("page-" + name).classList.add("active");
  document.querySelectorAll(".tab")[name === "sandboxes" ? 0 : 1].classList.add("active");
  if (name === "settings") loadSettings();
}

async function api(path, opts) {
  const res = await fetch(API + path, { headers: { "Content-Type": "application/json" }, ...opts });
  return res.json();
}

// ── URL builder (mirrors server logic) ──
function sandboxUrl(id, suffix) {
  const sub = suffix ? id + "-" + suffix : id;
  if (settings.domain) return (settings.protocol || "https") + "://" + sub + "." + settings.domain;
  return "http://" + sub + ".localhost:" + location.port;
}

// ── Sandboxes ──
async function refresh() {
  const data = await api("/workspaces");
  workspaces = data.workspaces || {};
  render();
}

async function create() {
  const input = document.getElementById("userId");
  const userId = input.value.trim();
  if (!userId) { input.focus(); return toast("Introduce un userId", "error"); }
  input.value = "";
  toast("Creando sandbox...");
  const result = await api("/workspaces", { method: "POST", body: JSON.stringify({ userId }) });
  if (result.error) return toast(result.error, "error");
  toast("Sandbox " + result.workspaceId + " creado", "success");
  refresh();
}

async function addPort(id) {
  const input = document.getElementById("port-input-" + id);
  if (!input) {
    const container = document.getElementById("ports-" + id);
    const el = document.createElement("span");
    el.innerHTML = '<input class="port-input" id="port-input-' + id + '" type="number" min="1" max="65535" placeholder="puerto">';
    container.insertBefore(el, container.lastElementChild);
    const inp = document.getElementById("port-input-" + id);
    inp.focus();
    inp.addEventListener("keydown", async (e) => { if (e.key === "Enter") await submitPort(id); if (e.key === "Escape") el.remove(); });
    inp.addEventListener("blur", () => setTimeout(() => el.remove(), 200));
    return;
  }
  await submitPort(id);
}

async function submitPort(id) {
  const input = document.getElementById("port-input-" + id);
  const p = Number(input.value);
  if (!p || p < 1 || p > 65535) return toast("Puerto invalido", "error");
  const ws = workspaces[id];
  const current = ws.ports || [];
  if (current.includes(p)) return toast("Puerto ya existe", "error");
  await api("/workspaces/" + id + "/ports", { method: "POST", body: JSON.stringify({ ports: [...current, p] }) });
  refresh();
}

async function removePort(id, p) {
  const ws = workspaces[id];
  await api("/workspaces/" + id + "/ports", { method: "POST", body: JSON.stringify({ ports: (ws.ports || []).filter(x => x !== p) }) });
  refresh();
}

async function start(id) { toast("Iniciando..."); await api("/workspaces/" + id + "/start", { method: "POST" }); refresh(); }
async function stop(id) { toast("Deteniendo..."); await api("/workspaces/" + id + "/stop", { method: "POST" }); refresh(); }
async function remove(id) { if (!confirm("Eliminar sandbox " + id + "?")) return; await api("/workspaces/" + id, { method: "DELETE" }); refresh(); }

function age(ts) {
  if (!ts) return "-";
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 60) return m + "m";
  const h = Math.floor(m / 60);
  if (h < 24) return h + "h " + (m % 60) + "m";
  return Math.floor(h / 24) + "d " + (h % 24) + "h";
}

function render() {
  const entries = Object.values(workspaces);
  const running = entries.filter(w => w.status === "running").length;
  document.getElementById("stat-total").textContent = entries.length;
  document.getElementById("stat-running").textContent = running;
  document.getElementById("stat-stopped").textContent = entries.length - running;

  const grid = document.getElementById("grid");
  if (!entries.length) {
    grid.innerHTML = '<div class="empty"><svg width="48" height="48" fill="none" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="18" rx="3" stroke="currentColor" stroke-width="1.5"/><path d="M7 8l4 4-4 4M13 16h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><h3>Sin sandboxes</h3><p>Crea uno introduciendo un ID de usuario arriba.</p></div>';
    return;
  }

  grid.innerHTML = entries.map(w => {
    const on = w.status === "running";
    const cls = on ? "running" : "stopped";
    const ocUrl = sandboxUrl(w.workspaceId);
    const pvUrl = sandboxUrl(w.workspaceId, "preview");
    return '<div class="card">' +
      '<div class="card-head"><div class="card-title"><svg width="16" height="16" fill="none" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="18" rx="3" stroke="currentColor" stroke-width="1.5"/><path d="M7 8l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' + w.workspaceId + '</div><span class="badge badge-' + cls + '"><span class="dot dot-' + cls + '"></span>' + w.status + '</span></div>' +
      '<div class="info"><div class="info-item">User<strong>' + (w.userId || w.workspaceId) + '</strong></div><div class="info-item">Container<strong>' + (w.containerId || "-") + '</strong></div><div class="info-item">Creado<strong>' + age(w.createdAt) + '</strong></div><div class="info-item">Visto<strong>' + age(w.lastSeen) + '</strong></div></div>' +
      '<div class="links"><a class="link-btn' + (on ? '' : ' disabled') + '" href="' + ocUrl + '" target="_blank">OpenCode</a><a class="link-btn' + (on ? '' : ' disabled') + '" href="' + pvUrl + '" target="_blank">Preview</a></div>' +
      '<div class="ports" id="ports-' + w.workspaceId + '">' +
        (w.ports || []).map(function(p) {
          return '<a class="port-tag" href="' + sandboxUrl(w.workspaceId, p) + '" target="_blank">:' + p + '<span class="remove" onclick="event.preventDefault();event.stopPropagation();removePort(\\'' + w.workspaceId + '\\',' + p + ')">x</span></a>';
        }).join("") +
        '<span class="add-port" onclick="addPort(\\'' + w.workspaceId + '\\')">+ puerto</span>' +
      '</div>' +
      '<div class="actions">' +
        (on ? '<button class="btn btn-sm btn-ghost" onclick="stop(\\''+w.workspaceId+'\\')">Detener</button>' : '<button class="btn btn-sm btn-primary" onclick="start(\\''+w.workspaceId+'\\')">Iniciar</button>') +
        '<button class="btn btn-sm btn-danger" onclick="remove(\\''+w.workspaceId+'\\')">Eliminar</button>' +
      '</div></div>';
  }).join("");
}

// ── Settings ──
async function loadSettings() {
  settings = await api("/settings");
  document.getElementById("s-driver").value = settings.driver || "local";
  document.getElementById("s-domain").value = settings.domain || "";
  document.getElementById("s-protocol").value = settings.protocol || "http";
  document.getElementById("s-image").value = settings.image || "";
  document.getElementById("s-memory").value = settings.memory || "4g";
  document.getElementById("s-cpus").value = settings.cpus || "2";

  const isPortainer = settings.driver === "portainer";
  document.getElementById("portainer-fields").style.display = isPortainer ? "" : "none";
  document.getElementById("portainer-fields2").style.display = isPortainer ? "flex" : "none";
  document.getElementById("portainer-test-area").style.display = isPortainer ? "" : "none";
  if (isPortainer) {
    document.getElementById("s-portainer-url").value = settings.portainerUrl || "";
    document.getElementById("s-portainer-key").value = "";
    document.getElementById("s-portainer-key").placeholder = settings.portainerApiKey || "ptr_xxxxxxxxxxxx";
    document.getElementById("s-portainer-env").value = settings.portainerEnvId || "1";
  }
}

async function saveSettings() {
  const body = {
    domain: document.getElementById("s-domain").value.trim() || null,
    protocol: document.getElementById("s-protocol").value,
    image: document.getElementById("s-image").value.trim(),
    memory: document.getElementById("s-memory").value.trim(),
    cpus: document.getElementById("s-cpus").value.trim(),
  };
  if (settings.driver === "portainer") {
    body.portainerUrl = document.getElementById("s-portainer-url").value.trim();
    const key = document.getElementById("s-portainer-key").value.trim();
    if (key) body.portainerApiKey = key;
    body.portainerEnvId = document.getElementById("s-portainer-env").value.trim();
  }
  await api("/settings", { method: "POST", body: JSON.stringify(body) });
  toast("Configuracion guardada", "success");
}

async function testConnection() {
  const el = document.getElementById("test-result");
  el.innerHTML = '<div class="test-result" style="color:var(--text-dim)">Conectando...</div>';
  try {
    const result = await api("/settings/test", { method: "POST" });
    if (result.ok) {
      el.innerHTML = '<div class="test-result test-ok">Conectado: ' + (result.server || result.driver) + (result.containers != null ? ' (' + result.containers + ' containers, ' + result.images + ' images)' : '') + '</div>';
    } else {
      el.innerHTML = '<div class="test-result test-fail">Error: ' + (result.error || 'desconocido') + '</div>';
    }
  } catch (err) {
    el.innerHTML = '<div class="test-result test-fail">Error: ' + err.message + '</div>';
  }
}

// ── Init ──
loadSettings().then(() => refresh());
setInterval(refresh, 10000);
document.getElementById("userId").addEventListener("keydown", e => { if (e.key === "Enter") create(); });
</script>
</body>
</html>`;
