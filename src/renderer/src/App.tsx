import { useState, useEffect, useCallback, useRef } from 'react'
import type { Settings } from '../../main/store'

declare global {
  interface Window {
    hebjib: {
      getSettings: () => Promise<{ settings: Settings; platform: string }>
      saveSettings: (s: Settings) => Promise<{ ok: boolean }>
    }
  }
}

// Convert a KeyboardEvent to an Electron Accelerator string
function toAccelerator(e: KeyboardEvent): string | null {
  const ignored = ['Control', 'Shift', 'Alt', 'Meta', 'OS']
  if (ignored.includes(e.key)) return null

  const parts: string[] = []
  if (e.ctrlKey) parts.push('Control')
  if (e.altKey) parts.push('Alt')
  if (e.shiftKey) parts.push('Shift')
  if (e.metaKey) parts.push('Meta')

  const key = e.key === ' ' ? 'Space' : e.key.length === 1 ? e.key.toUpperCase() : e.key
  parts.push(key)

  return parts.join('+')
}

function Toggle({
  label,
  sub,
  checked,
  onChange,
}: {
  label: string
  sub?: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="flex items-center justify-between cursor-pointer group py-2">
      <span>
        <span className="text-gray-200 text-sm font-medium">{label}</span>
        {sub && <span className="block text-gray-500 text-xs mt-0.5">{sub}</span>}
      </span>
      <div
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-5 rounded-full transition-colors duration-200 flex-shrink-0 ml-4
          ${checked ? 'bg-blue-500' : 'bg-gray-600'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200
            ${checked ? 'translate-x-5' : 'translate-x-0'}`}
        />
      </div>
    </label>
  )
}

export default function App() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [capturing, setCapturing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const captureRef = useRef(false)

  useEffect(() => {
    window.hebjib.getSettings().then(({ settings }) => setSettings(settings))
  }, [])

  const startCapture = useCallback(() => {
    setCapturing(true)
    captureRef.current = true
  }, [])

  useEffect(() => {
    if (!capturing) return
    const handler = (e: KeyboardEvent) => {
      e.preventDefault()
      e.stopPropagation()
      if (!captureRef.current) return
      const acc = toAccelerator(e)
      if (!acc) return
      captureRef.current = false
      setCapturing(false)
      setSettings(prev => prev ? { ...prev, hotkey: acc } : prev)
    }
    window.addEventListener('keydown', handler, true)
    return () => window.removeEventListener('keydown', handler, true)
  }, [capturing])

  const handleSave = async () => {
    if (!settings) return
    setSaving(true)
    await window.hebjib.saveSettings(settings)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (!settings) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-gray-400 text-sm">Loading…</div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-gray-900 text-gray-100 flex flex-col select-none">
      {/* Header */}
      <div className="px-5 pt-5 pb-3 border-b border-gray-800 flex items-center gap-3">
        <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center text-xs font-bold tracking-tight">
          HJ
        </div>
        <div>
          <div className="text-sm font-semibold text-white">heb-jib</div>
          <div className="text-xs text-gray-500">Hebrew ↔ English fixer</div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">

        {/* Hotkey */}
        <div>
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">
            Global hotkey
          </div>
          <div className="flex items-center gap-3">
            <div
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-mono text-center transition-colors
                ${capturing
                  ? 'border-blue-500 bg-blue-950 text-blue-300 animate-pulse'
                  : 'border-gray-700 bg-gray-800 text-gray-200'}`}
            >
              {capturing ? 'Press your key combo…' : settings.hotkey}
            </div>
            <button
              onClick={capturing ? () => { setCapturing(false); captureRef.current = false } : startCapture}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors
                ${capturing
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-blue-600 text-white hover:bg-blue-500'}`}
            >
              {capturing ? 'Cancel' : 'Change'}
            </button>
          </div>
        </div>

        {/* Direction */}
        <div>
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">
            Conversion direction
          </div>
          <div className="flex flex-col gap-1">
            {(
              [
                ['auto', 'Auto-detect (recommended)', 'Detects Hebrew vs. Latin dominance'],
                ['heb-to-eng', 'Hebrew → English', 'Input is Hebrew characters, output English'],
                ['eng-to-heb', 'English → Hebrew', 'Input is English letters, output Hebrew'],
              ] as [Settings['direction'], string, string][]
            ).map(([val, label, sub]) => (
              <label key={val} className="flex items-start gap-3 cursor-pointer py-1.5 group">
                <div className="mt-0.5 flex-shrink-0">
                  <div
                    onClick={() => setSettings(prev => prev ? { ...prev, direction: val } : prev)}
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors
                      ${settings.direction === val ? 'border-blue-500 bg-blue-500' : 'border-gray-600'}`}
                  >
                    {settings.direction === val && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </div>
                </div>
                <div
                  onClick={() => setSettings(prev => prev ? { ...prev, direction: val } : prev)}
                >
                  <div className="text-sm text-gray-200">{label}</div>
                  <div className="text-xs text-gray-500">{sub}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div className="border-t border-gray-800 pt-3 space-y-0.5">
          <Toggle
            label="Auto-paste result"
            sub="Simulates Ctrl+C → transform → Ctrl+V (requires xdotool on Linux)"
            checked={settings.autoPaste}
            onChange={v => setSettings(prev => prev ? { ...prev, autoPaste: v } : prev)}
          />
          <Toggle
            label="Show notification"
            sub="Brief OS notification after each conversion"
            checked={settings.showNotification}
            onChange={v => setSettings(prev => prev ? { ...prev, showNotification: v } : prev)}
          />
          <Toggle
            label="Start at login"
            sub="Launch heb-jib automatically when you log in"
            checked={settings.startAtLogin}
            onChange={v => setSettings(prev => prev ? { ...prev, startAtLogin: v } : prev)}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-gray-800 flex items-center justify-between">
        <span className="text-xs text-gray-600">
          {saved ? '✓ Saved' : ''}
        </span>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50
                     text-white text-sm font-medium transition-colors"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  )
}
