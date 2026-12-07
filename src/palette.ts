// Thot palette — every color the app paints, per theme, in one place.
// Scopes and code tokens name a hue key; theme.ts turns each key into a CSS
// variable (--thot-<key>) whose value swaps with the theme. Light values are
// derived from the dark hue (OKLCH, lightness lowered to >= 4.6:1 on the light
// background) and are a starting point for Sean's eye, not a final palette.

export type Hue = keyof typeof palette.dark

export const palette = {
  dark: {
    orange: '#FF9D00', yellow: '#FFD866', magenta: '#BF437F', slate: '#6272A4',
    red: '#F34D3E', indigo: '#6767FC', periwinkle: '#8989E3', lemon: '#F1FA8C',
    lavender: '#AB9DF2', cyan: '#8BE9FD', green: '#50FA7B', gold: '#DFC532',
    aqua: '#8AEEFB', coral: '#FF6B6B', pink: '#F8A5C2', steel: '#5A7DB8',
    khaki: '#E6DB74', mint: '#93F9C6', lime: '#E2FF79', purple: '#BD93F9',
    hotpink: '#FF79C6', peach: '#FFB86C', error: '#FF5555', tangerine: '#FF9E64',
    sky: '#7DCFFF',
  },
  light: {
    orange: '#A06100', yellow: '#8B6E00', magenta: '#C1367C', slate: '#5D6FA5',
    red: '#D02D23', indigo: '#5E5EE6', periwinkle: '#6966C6', lemon: '#707500',
    lavender: '#7664BC', cyan: '#007C8F', green: '#008232', gold: '#806F00',
    aqua: '#007D89', coral: '#D02B38', pink: '#A85575', steel: '#4B71B1',
    khaki: '#7B7100', mint: '#008055', lime: '#667800', purple: '#8757C3',
    hotpink: '#C02F8B', peach: '#B25634', error: '#D02B33', tangerine: '#B55500',
    sky: '#0178A8',
  },
} as const

// Editor chrome — not scopes; these style the editor itself.
export const chrome = {
  dark: {
    bg: '#1A1A1A', fg: '#E6E6E6', gutter: '#6272A4', cursor: '#E6E6E6',
    selection: 'rgba(255, 255, 255, 0.25)', activeLine: 'rgba(68, 71, 90, 0.3)',
    button: '#6272A4', buttonHover: 'rgba(68, 71, 90, 0.4)',
  },
  light: {
    bg: '#FAF9F6', fg: '#1F1F1F', gutter: '#8A93B2', cursor: '#1F1F1F',
    selection: 'rgba(0, 0, 0, 0.14)', activeLine: 'rgba(0, 0, 0, 0.04)',
    button: '#8A93B2', buttonHover: 'rgba(0, 0, 0, 0.06)',
  },
} as const

export type ThemeName = keyof typeof palette
