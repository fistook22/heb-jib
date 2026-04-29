# heb-jib — Desktop System Tray App (Revised Plan)

## What We're Building

A desktop background app that:
- Lives in the **system tray** (hidden icons area)
- Listens for a **global hotkey** (default: F10, fully customizable)
- On hotkey press: reads selected text via clipboard → transforms Hebrew↔English → pastes result back
- Has a small **Settings window** (opened from tray) to change the hotkey
- Works in ANY application (browser, editor, chat, etc.)

Reference: LangOver for Windows.

---

## Tech Stack

**Electron + TypeScript + Tailwind CSS**

- `electron` — app shell, system tray, global shortcuts, clipboard, window management
- `electron-store` — persist user settings (hotkey preference, direction mode)
- `@nut-tree-fork/nut-js` — simulate Ctrl+C / Ctrl+V keystrokes to grab & paste selection
- `vite` + `electron-vite` — fast build tooling
- React (for the Settings window UI only)

---

## How the Hotkey Flow Works

1. User selects text in any app
2. User presses F10 (or custom hotkey)
3. heb-jib:
   a. Saves current clipboard content
   b. Simulates Ctrl+C to copy selection into clipboard
   c. Reads clipboard text
   d. Runs transform (auto-detect direction, or user-locked direction)
   e. Writes transformed text back to clipboard
   f. Simulates Ctrl+V to paste transformed text in place of selection
   g. Restores original clipboard content (after short delay)

---

## File Structure

```
heb-jib/
├── electron/
│   ├── main.ts             # App entry: tray, globalShortcut, IPC, window management
│   ├── hotkey.ts           # Register/unregister global hotkeys
│   ├── clipboard-swap.ts   # copy-selection → transform → paste-back logic
│   └── preload.ts          # Secure IPC bridge for renderer
├── src/
│   ├── settings/
│   │   ├── App.tsx          # Settings window UI
│   │   └── main.tsx         # Settings renderer entry
│   ├── lib/
│   │   ├── mappings.ts      # HEB_TO_ENG / ENG_TO_HEB keyboard layout tables
│   │   └── transformer.ts   # Transform logic + auto-detect direction
│   └── globals.css
├── assets/
│   ├── tray-icon.png        # 16x16 / 22x22 tray icon
│   └── tray-icon-active.png # Brief flash on conversion
├── electron-vite.config.ts
├── package.json
└── tsconfig.json
```

---

## Implementation Steps

### 1. Scaffold with electron-vite
```
npx create-electron-app@latest . --template=vite-ts
```
Or use `electron-vite` directly.

### 2. `src/lib/mappings.ts`
Full standard Israeli Hebrew ↔ English QWERTY mapping tables (same as before), shared between main and renderer processes.

### 3. `src/lib/transformer.ts`
- `transformHebrewToEnglish(text)`
- `transformEnglishToHebrew(text)`
- `autoTransform(text)` — detects dominant script, returns `{ result, direction }`

### 4. `electron/clipboard-swap.ts`
- Save clipboard → Ctrl+C → read → transform → write → Ctrl+V → restore
- Short 80ms delay between steps to let OS clipboard settle
- Uses `@nut-tree-fork/nut-js` for key simulation, Electron `clipboard` API for read/write

### 5. `electron/hotkey.ts`
- `registerHotkey(accelerator, callback)` — wraps `globalShortcut.register`
- `unregisterAll()` — clean up on settings change
- Validates that the key combo is not already taken

### 6. `electron/main.ts`
- Create `Tray` with icon
- Tray right-click context menu: **Settings**, **Quit**
- Tray left-click (or double-click): open Settings window
- On app ready: load saved hotkey from `electron-store`, register it
- IPC handlers: `update-hotkey`, `get-settings`
- `BrowserWindow` for Settings (hidden by default, shown on demand, `skipTaskbar: true`)

### 7. `src/settings/App.tsx` — Settings Window
- Current hotkey display + capture-new-hotkey button ("Press any key combo...")
- Direction mode toggle: **Auto-detect** | **Always Hebrew→English** | **Always English→Hebrew**
- "Start at login" checkbox (uses `app.setLoginItemSettings`)
- Save button → IPC → main re-registers hotkey

---

## Key Design Decisions

- **No persistent window** — app is headless; Settings window is shown only on demand
- **Clipboard restore** — original clipboard content is restored ~500ms after paste so the user's clipboard isn't trashed
- **Auto-detect is default** — majority Hebrew Unicode in selection → Hebrew→English; else English→Hebrew
- **Electron** chosen for cross-platform (Windows + Linux + Mac) with one codebase
- **No internet required** — fully offline

---

## Out of Scope (v1)

- Reverse text direction (LangOver's F6)
- Multiple language pairs (Russian, Arabic) — architecture supports it via new mapping files
- Clipboard history panel
