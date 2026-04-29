import { app, BrowserWindow, Tray, Menu, ipcMain, nativeImage, shell } from 'electron'
import { join } from 'path'
import { loadSettings, saveSettings } from './store'
import type { Settings } from './store'
import { registerHotkey, unregisterAll } from './hotkey'
import { runClipboardSwap } from './clipboard'

let tray: Tray | null = null
let settingsWin: BrowserWindow | null = null
let settings: Settings

function iconPath(): string {
  return app.isPackaged
    ? join(process.resourcesPath, 'icon.png')
    : join(__dirname, '../../resources/icon.png')
}

function createSettingsWindow(): void {
  if (settingsWin) {
    settingsWin.show()
    settingsWin.focus()
    return
  }

  settingsWin = new BrowserWindow({
    width: 420,
    height: 380,
    resizable: false,
    skipTaskbar: true,
    title: 'heb-jib Settings',
    icon: iconPath(),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  settingsWin.setMenuBarVisibility(false)

  if (process.env.ELECTRON_RENDERER_URL) {
    settingsWin.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    settingsWin.loadFile(join(__dirname, '../renderer/index.html'))
  }

  settingsWin.on('close', (e) => {
    e.preventDefault()
    settingsWin?.hide()
  })

  settingsWin.on('closed', () => {
    settingsWin = null
  })
}

function buildTrayMenu(): Menu {
  return Menu.buildFromTemplate([
    { label: 'heb-jib', enabled: false },
    { type: 'separator' },
    { label: 'Settings', click: () => createSettingsWindow() },
    {
      label: 'Start at login',
      type: 'checkbox',
      checked: settings.startAtLogin,
      click(item) {
        settings.startAtLogin = item.checked
        saveSettings(settings)
        app.setLoginItemSettings({ openAtLogin: item.checked })
      },
    },
    { type: 'separator' },
    { label: 'Quit heb-jib', click: () => app.exit(0) },
  ])
}

function applyHotkey(): void {
  const ok = registerHotkey(settings.hotkey, () => {
    runClipboardSwap(settings).catch(console.error)
  })
  if (!ok) {
    console.warn(`Failed to register hotkey: ${settings.hotkey}`)
  }
}

app.whenReady().then(() => {
  settings = loadSettings()

  app.setLoginItemSettings({ openAtLogin: settings.startAtLogin })

  const icon = nativeImage.createFromPath(iconPath())
  tray = new Tray(icon)
  tray.setToolTip('heb-jib — press ' + settings.hotkey + ' to fix gibberish')
  tray.setContextMenu(buildTrayMenu())

  tray.on('double-click', () => createSettingsWindow())

  applyHotkey()

  // IPC — settings bridge
  ipcMain.handle('settings:get', () => ({ settings, platform: process.platform }))

  ipcMain.handle('settings:save', (_e, next: Settings) => {
    const hotkeyChanged = next.hotkey !== settings.hotkey
    settings = next
    saveSettings(settings)

    if (hotkeyChanged) {
      applyHotkey()
      tray?.setToolTip('heb-jib — press ' + settings.hotkey + ' to fix gibberish')
    }

    tray?.setContextMenu(buildTrayMenu())
    return { ok: true }
  })

  // Prevent app from quitting when all windows close (it lives in the tray)
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      // do NOT quit — stay in tray
    }
  })

  app.on('will-quit', () => unregisterAll())
})
