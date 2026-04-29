import { app } from 'electron'
import { join } from 'path'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'

export interface Settings {
  hotkey: string
  direction: 'auto' | 'eng-to-heb' | 'heb-to-eng'
  autoPaste: boolean
  showNotification: boolean
  startAtLogin: boolean
}

const DEFAULT_SETTINGS: Settings = {
  hotkey: 'F10',
  direction: 'auto',
  autoPaste: true,
  showNotification: true,
  startAtLogin: false,
}

const CONFIG_PATH = join(app.getPath('userData'), 'settings.json')

export function loadSettings(): Settings {
  try {
    if (!existsSync(CONFIG_PATH)) return { ...DEFAULT_SETTINGS }
    return { ...DEFAULT_SETTINGS, ...JSON.parse(readFileSync(CONFIG_PATH, 'utf-8')) }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveSettings(settings: Settings): void {
  mkdirSync(app.getPath('userData'), { recursive: true })
  writeFileSync(CONFIG_PATH, JSON.stringify(settings, null, 2))
}
