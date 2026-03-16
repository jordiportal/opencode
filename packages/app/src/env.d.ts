import "solid-js"

interface ImportMetaEnv {
  readonly VITE_OPENCODE_SERVER_HOST: string
  readonly VITE_OPENCODE_SERVER_PORT: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module "solid-js" {
  namespace JSX {
    interface Directives {
      sortable: true
    }
  }
}

declare module "@novnc/novnc/core/rfb.js" {
  export default class RFB {
    constructor(target: HTMLElement, url: string, options?: Record<string, unknown>)
    disconnect(): void
    scaleViewport: boolean
    resizeSession: boolean
    viewOnly: boolean
  }
}
