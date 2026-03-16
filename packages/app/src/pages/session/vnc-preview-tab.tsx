import { createMemo, createSignal, createResource, onCleanup, onMount, Show } from "solid-js"

type VncState = "idle" | "connecting" | "connected" | "disconnected" | "error"

async function fetchVncConfig(): Promise<string | null> {
  try {
    const res = await fetch("/vnc-config")
    if (!res.ok) return null
    const data = await res.json()
    return data.wsUrl ?? null
  } catch {
    return null
  }
}

export function VncPreviewTab(props: {
  wsUrl?: string
  label?: string
}) {
  let containerRef: HTMLDivElement | undefined
  let rfbInstance: any = null

  const [state, setState] = createSignal<VncState>("idle")
  const [errorMsg, setErrorMsg] = createSignal("")
  const [configUrl] = createResource(fetchVncConfig)

  const wsUrl = createMemo(() => {
    if (props.wsUrl) return props.wsUrl
    const remote = configUrl()
    if (remote) return remote
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:"
    return `${proto}//${window.location.host}/vnc-ws`
  })

  async function connect() {
    if (!containerRef || rfbInstance) return

    const url = wsUrl()
    if (!url || url.endsWith("/vnc-ws")) {
      const remote = await fetchVncConfig()
      if (!remote) {
        setState("error")
        setErrorMsg("VNC not configured")
        return
      }
    }

    setState("connecting")

    try {
      // @ts-ignore untyped module
      const { default: RFB } = await import("@novnc/novnc/core/rfb.js")

      const rfb = new RFB(containerRef, wsUrl())
      rfb.scaleViewport = true
      rfb.resizeSession = false
      rfb.clipViewport = true
      rfb.showDotCursor = true

      rfb.addEventListener("connect", () => setState("connected"))
      rfb.addEventListener("disconnect", (e: any) => {
        rfbInstance = null
        if (e.detail?.clean) {
          setState("disconnected")
        } else {
          setState("error")
          setErrorMsg("Connection lost")
        }
      })

      rfbInstance = rfb
    } catch (err: any) {
      setState("error")
      setErrorMsg(err?.message ?? "Failed to initialize VNC")
    }
  }

  function disconnect() {
    if (rfbInstance) {
      try {
        rfbInstance.disconnect()
      } catch {}
      rfbInstance = null
    }
  }

  onMount(() => {
    if (configUrl.loading) {
      const check = setInterval(() => {
        if (!configUrl.loading) {
          clearInterval(check)
          connect()
        }
      }, 100)
      onCleanup(() => clearInterval(check))
    } else {
      connect()
    }
  })

  onCleanup(() => disconnect())

  const stateLabel = () => {
    switch (state()) {
      case "connecting":
        return "Connecting…"
      case "disconnected":
        return "Disconnected"
      case "error":
        return errorMsg() || "Connection error"
      default:
        return ""
    }
  }

  return (
    <div class="flex flex-col h-full overflow-hidden">
      <Show when={state() !== "connected"}>
        <div class="absolute inset-0 z-10 flex items-center justify-center bg-background-base/80">
          <div class="flex flex-col items-center gap-3">
            <Show when={state() === "connecting"}>
              <div class="text-12-regular text-text-weak animate-pulse">{stateLabel()}</div>
            </Show>
            <Show when={state() === "disconnected" || state() === "error"}>
              <div class="text-12-regular text-text-weak">{stateLabel()}</div>
              <button
                class="px-3 py-1.5 text-12-medium rounded-md bg-surface-base hover:bg-surface-hover text-text-base border border-border-base transition-colors"
                onClick={() => connect()}
              >
                Reconnect
              </button>
            </Show>
            <Show when={state() === "idle"}>
              <button
                class="px-3 py-1.5 text-12-medium rounded-md bg-surface-base hover:bg-surface-hover text-text-base border border-border-base transition-colors"
                onClick={() => connect()}
              >
                Connect
              </button>
            </Show>
          </div>
        </div>
      </Show>
      <div ref={containerRef} class="flex-1 min-h-0 w-full" />
    </div>
  )
}
