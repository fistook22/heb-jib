import { globalShortcut } from 'electron'

let currentAccelerator = ''

export function registerHotkey(accelerator: string, handler: () => void): boolean {
  unregisterAll()
  try {
    const ok = globalShortcut.register(accelerator, handler)
    if (ok) currentAccelerator = accelerator
    return ok
  } catch {
    return false
  }
}

export function unregisterAll(): void {
  if (currentAccelerator) {
    globalShortcut.unregister(currentAccelerator)
    currentAccelerator = ''
  }
}
