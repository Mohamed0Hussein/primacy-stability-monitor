// Each storage temperature gets one colour, used for chips, dots and filters.
export const CONDITION_COLORS: Record<string, { dot: string; chipBg: string; chipFg: string; lightBg: string; lightFg: string }> = {
  '40': { dot: '#F97066', chipBg: '#2A1C1B', chipFg: '#FDA29B', lightBg: '#FEE4E2', lightFg: '#912018' },
  '30': { dot: '#FDB022', chipBg: '#2A2312', chipFg: '#FEC84B', lightBg: '#FEF0C7', lightFg: '#7A3E00' },
  '25': { dot: '#5FD4B5', chipBg: '#12261F', chipFg: '#7CE0C3', lightBg: '#D7F5EC', lightFg: '#0B5A47' },
  '5': { dot: '#7CB4FF', chipBg: '#141E2E', chipFg: '#A8CBFF', lightBg: '#DCE8FB', lightFg: '#1D4E99' },
}

export const TEMPS = ['40', '30', '25', '5'] as const

export const tempOf = (condition: string) => condition.split('-')[0]

export const TEMP_LABELS: Record<string, string> = {
  '40': '40°C / 75% RH', '30': '30°C / 65% RH', '25': '25°C / 60% RH', '5': '5°C',
}
