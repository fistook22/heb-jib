# Gibberish Language Transformer — Implementation Plan

## What We're Building

A web app that fixes text typed in the wrong keyboard layout. The primary use case: you typed with Hebrew keyboard active while thinking you were typing English (or vice versa), producing garbled gibberish. Paste it in, press convert, get the intended text back.

**Reference tools:** LangOver (Windows desktop), TextSwitcher (GitHub).  
**Our version:** Browser-based, no install, focused on Hebrew ↔ English QWERTY.

---

## Tech Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** for styling
- **No backend** — pure client-side logic; the mapping tables are static

---

## Core Algorithm

Each keyboard layout maps physical keys to characters. A Hebrew keyboard maps:

| Physical key | English (QWERTY) | Hebrew |
|---|---|---|
| a | a | ש |
| b | b | נ |
| c | c | ב |
| ... | ... | ... |

**Scenario 1 — Hebrew→English ("I typed in Hebrew, meant English"):**  
Take each Hebrew character → look up its physical key position → output the English character for that key.

**Scenario 2 — English→Hebrew ("I typed in English, meant Hebrew"):**  
Take each English character → look up its physical key position → output the Hebrew character for that key.

Auto-detect direction: if the input text is predominantly Hebrew Unicode range (U+0590–U+05FF), assume Hebrew→English; otherwise English→Hebrew.

---

## File Structure

```
heb-jib/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout, metadata
│   │   ├── page.tsx            # Main page
│   │   └── globals.css         # Tailwind base
│   ├── lib/
│   │   ├── mappings.ts         # Hebrew↔English keyboard mapping tables
│   │   └── transformer.ts      # Core transform logic (both directions + auto-detect)
│   └── components/
│       ├── TransformerCard.tsx  # Main UI: input + output + controls
│       └── CopyButton.tsx       # Reusable copy-to-clipboard button
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.ts
```

---

## Implementation Steps

### 1. Scaffold the project
```
npx create-next-app@latest . --typescript --tailwind --app --src-dir --no-git --import-alias "@/*"
```

### 2. `src/lib/mappings.ts`
Define the full standard Israeli Hebrew keyboard layout as two lookup maps:
- `HEB_TO_ENG`: `{ 'ש': 'a', 'נ': 'b', ... }`
- `ENG_TO_HEB`: `{ 'a': 'ש', 'b': 'נ', ... }`

Also include: digit row, punctuation (`.`, `,`, `;`, `'`, `/`), and shift-layer symbols where the mapping differs.

### 3. `src/lib/transformer.ts`
- `transformHebrewToEnglish(text: string): string` — maps each char through `HEB_TO_ENG`, passes through unmapped chars unchanged
- `transformEnglishToHebrew(text: string): string` — maps each char through `ENG_TO_HEB`
- `autoTransform(text: string): { result: string; direction: 'heb→eng' | 'eng→heb' }` — detects dominant script, picks the right transform

### 4. `src/components/TransformerCard.tsx`
UI layout:
- **Top textarea** — "Gibberish input" with placeholder text, auto-resize
- **Control bar** — auto-detect badge + two manual direction buttons (`Hebrew → English`, `English → Hebrew`) + "Swap" button
- **Bottom output area** — read-only result, shows detected direction label, `Copy` button
- Live transform on every keystroke (debounced ~150ms)

### 5. `src/app/page.tsx` + `layout.tsx`
- Centered single-page layout, dark/light mode via Tailwind
- Page title: "heb-jib — Fix your gibberish"
- Brief one-line description below the header

### 6. `src/components/CopyButton.tsx`
Small button with clipboard icon, "Copied!" flash state after click.

---

## Key Design Decisions

- **No server needed** — mappings are hardcoded, transform is O(n) string walk, instant in-browser
- **Live conversion** — output updates as you type, no button required (but manual direction buttons override auto-detect)
- **Unmapped characters pass through** — spaces, numbers (where no mapping exists), emoji are left as-is
- **Shift layer** — include uppercase English ↔ shifted Hebrew characters (e.g. `A` ↔ `ש` uppercase isn't a thing in Hebrew, so uppercase English maps to the same Hebrew char)

---

## Out of Scope (v1)

- Other language pairs (Russian, Arabic) — architecture supports adding them later via new mapping files
- Desktop hotkey / clipboard integration — browser security doesn't allow global hotkeys
- Backend / history persistence
