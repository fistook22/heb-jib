import { ENG_TO_HEB, HEB_TO_ENG } from './mappings'

export type Direction = 'eng-to-heb' | 'heb-to-eng'

export interface TransformResult {
  result: string
  direction: Direction
}

// U+05D0–U+05EA: Hebrew letters, U+05B0–U+05C7: nikud vowel marks
const HEB_CHAR_RE = /[ְ-ת]/

function dominantScript(text: string): 'hebrew' | 'latin' {
  let heb = 0
  let lat = 0
  for (const ch of text) {
    if (HEB_CHAR_RE.test(ch)) heb++
    else if (/[a-zA-Z]/.test(ch)) lat++
  }
  return heb >= lat ? 'hebrew' : 'latin'
}

export function transformEngToHeb(text: string): string {
  return [...text].map(ch => ENG_TO_HEB[ch] ?? ch).join('')
}

export function transformHebToEng(text: string): string {
  return [...text].map(ch => HEB_TO_ENG[ch] ?? ch).join('')
}

export function autoTransform(text: string): TransformResult {
  const direction: Direction =
    dominantScript(text) === 'hebrew' ? 'heb-to-eng' : 'eng-to-heb'
  const result =
    direction === 'heb-to-eng'
      ? transformHebToEng(text)
      : transformEngToHeb(text)
  return { result, direction }
}

export function transform(text: string, direction: Direction | 'auto'): TransformResult {
  if (direction === 'auto') return autoTransform(text)
  const result =
    direction === 'heb-to-eng' ? transformHebToEng(text) : transformEngToHeb(text)
  return { result, direction }
}
