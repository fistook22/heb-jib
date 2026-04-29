// Standard Israeli Hebrew keyboard layout — physical key → character produced
// when Hebrew layout is active. Used to convert between Hebrew and English text
// that was typed in the wrong keyboard layout.

export const ENG_TO_HEB: Record<string, string> = {
  // Row 2 — QWERTY
  q: '/', w: "'", e: 'ק', r: 'ר', t: 'א',
  y: 'ט', u: 'ו', i: 'ן', o: 'ם', p: 'פ',
  // Row 3 — ASDF
  a: 'ש', s: 'ד', d: 'ג', f: 'כ', g: 'ע',
  h: 'י', j: 'ח', k: 'ל', l: 'ך', ';': 'ף',
  // Row 4 — ZXCV
  z: 'ז', x: 'ס', c: 'ב', v: 'ה', b: 'נ',
  n: 'מ', m: 'צ', ',': 'ת', '.': 'ץ', '/': '.',
  // Uppercase — same Hebrew chars (Hebrew has no case)
  Q: '/', W: "'", E: 'ק', R: 'ר', T: 'א',
  Y: 'ט', U: 'ו', I: 'ן', O: 'ם', P: 'פ',
  A: 'ש', S: 'ד', D: 'ג', F: 'כ', G: 'ע',
  H: 'י', J: 'ח', K: 'ל', L: 'ך',
  Z: 'ז', X: 'ס', C: 'ב', V: 'ה', B: 'נ',
  N: 'מ', M: 'צ',
}

// Inverse map: Hebrew char → English key at the same physical position
export const HEB_TO_ENG: Record<string, string> = {}

for (const [eng, heb] of Object.entries(ENG_TO_HEB)) {
  // Only set from lowercase entries to avoid duplicate value assignments
  if (eng === eng.toLowerCase()) {
    HEB_TO_ENG[heb] = eng
  }
}
