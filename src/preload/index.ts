import { contextBridge, ipcRenderer } from 'electron'
import type { Settings } from '../main/store'

contextBridge.exposeInMainWorld('hebjib', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (s: Settings) => ipcRenderer.invoke('settings:save', s),
})
