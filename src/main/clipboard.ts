import { clipboard, Notification } from 'electron'
import { spawnSync } from 'child_process'
import { transform } from '../shared/transformer'
import type { Settings } from './store'

// Simulate a key combo at the OS level.
// On Linux: requires xdotool. On Windows: PowerShell. On macOS: osascript.
function simulateKey(action: 'copy' | 'paste'): boolean {
  try {
    if (process.platform === 'linux') {
      const key = action === 'copy' ? 'ctrl+c' : 'ctrl+v'
      const r = spawnSync('xdotool', ['key', '--clearmodifiers', key], { timeout: 600 })
      return r.status === 0

    } else if (process.platform === 'win32') {
      const keys = action === 'copy' ? '^c' : '^v'
      const r = spawnSync(
        'powershell',
        ['-NoProfile', '-NonInteractive', '-Command',
          `Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('${keys}')`],
        { timeout: 2000 }
      )
      return r.status === 0

    } else if (process.platform === 'darwin') {
      const key = action === 'copy' ? 'c' : 'v'
      const r = spawnSync(
        'osascript',
        ['-e', `tell application "System Events" to keystroke "${key}" using command down`],
        { timeout: 1000 }
      )
      return r.status === 0
    }
  } catch {
    // tool not available
  }
  return false
}

function sleep(ms: number): Promise<void> {
  return new Promise(r => setTimeout(r, ms))
}

export async function runClipboardSwap(settings: Settings): Promise<void> {
  const saved = clipboard.readText()

  if (settings.autoPaste) {
    simulateKey('copy')
    await sleep(80)
  }

  const input = clipboard.readText()
  if (!input.trim()) {
    clipboard.writeText(saved)
    return
  }

  const { result, direction } = transform(input, settings.direction)
  clipboard.writeText(result)

  if (settings.autoPaste) {
    await sleep(60)
    simulateKey('paste')
    // Restore original clipboard after paste settles
    await sleep(400)
    clipboard.writeText(saved)
  }

  if (settings.showNotification && Notification.isSupported()) {
    const label = direction === 'heb-to-eng' ? 'Hebrew → English' : 'English → Hebrew'
    new Notification({
      title: 'heb-jib',
      body: `${label}: ${result.slice(0, 60)}${result.length > 60 ? '…' : ''}`,
      silent: true,
    }).show()
  }
}
