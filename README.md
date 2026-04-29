# heb-jib

System tray app that fixes text typed in the wrong keyboard layout (Hebrew ↔ English).

## Quick start

```bash
npm install
npm run dev
```

## Usage

1. The app runs silently in your system tray.
2. Select text in **any** application that was typed in the wrong keyboard layout.
3. Press **F10** — the text is replaced with the correctly converted version.
4. Right-click the tray icon → **Settings** to change the hotkey or conversion direction.

## Auto-paste requirements

The auto-paste feature (select → F10 → done) needs a key simulation tool:

| OS | Tool |
|----|------|
| Linux | `xdotool` (`sudo apt install xdotool`) |
| Windows | PowerShell (built-in) |
| macOS | Accessibility permissions for the app |

Without the tool, the app transforms the clipboard but skips auto-paste — just press **Ctrl+V** manually after pressing F10.

## Build a distributable

```bash
npm run package
```

Outputs to `dist/`.

## Keyboard layout reference

Based on the standard Israeli Hebrew keyboard layout:

| Physical key | Hebrew character |
|---|---|
| a | ש | s | ד | d | ג | f | כ | g | ע |
| h | י | j | ח | k | ל | l | ך | ; | ף |
| e | ק | r | ר | t | א | y | ט | u | ו |
| z | ז | x | ס | c | ב | v | ה | b | נ |
| n | מ | m | צ | , | ת | . | ץ | / | . |
