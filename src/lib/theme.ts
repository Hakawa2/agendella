import type { CSSProperties } from 'react'
export type Tokens = {
  paper: string
  ink: string
  accent: string
  font: 'classic' | 'modern'
}
export const base: Tokens = {
  paper: '#faf7f0',
  ink: '#38271e',
  accent: '#945938',
  font: 'classic',
}
export function contrast(a: string, b: string) {
  function lum(hex: string) {
    const rgb = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
    return 0.2126 * rgb[0]! + 0.7152 * rgb[1]! + 0.0722 * rgb[2]!
  }
  return (lum(a) + 0.05) / (lum(b) + 0.05)
}
export function colors(tokens?: Partial<Tokens>) {
  const t = { ...base, ...tokens }
  if (contrast(t.paper, t.accent) < 4.5) t.accent = t.ink
  return t
}
export function style(tokens?: Partial<Tokens>) {
  const t = colors(tokens)
  return {
    '--paper': t.paper,
    '--ink': t.ink,
    '--bronze': t.accent,
    '--display':
      t.font === 'modern'
        ? 'Manrope, sans-serif'
        : '"Cormorant Garamond", Georgia, serif',
  } as CSSProperties
}
