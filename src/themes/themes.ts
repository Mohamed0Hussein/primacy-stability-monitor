// Concept C · Pull Planner — near-black workspace, lime accent, Geist.
export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  onPrimary: string;
  secondary: string;
  background: string;
  surface: string;
  surfaceVariant: string;
  text: string;
  textSecondary: string;
  border: string;
  error: string;
  success: string;
  warning: string;
  overlay: string;
  // Concept-specific
  accent: string;
  onAccent: string;
  raised: string;
  line: string;
}

export interface ThemeTokens {
  fontSans: string;
  fontMono: string;
  fontDisplay: string;
  radius: { sm: string; md: string; lg: string; xl: string; '2xl': string; pill: string };
}

export interface Theme {
  name: string;
  colors: ThemeColors;
  tokens: ThemeTokens;
}

export const defaultTokens: ThemeTokens = {
  fontSans: "'Geist Sans', system-ui, sans-serif",
  fontMono: "'Geist Mono', ui-monospace, monospace",
  fontDisplay: "'Geist Mono', ui-monospace, monospace",
  radius: { sm: '2px', md: '2px', lg: '2px', xl: '2px', '2xl': '2px', pill: '999px' },
};

export const darkTheme: Theme = {
  name: 'dark',
  colors: {
    primary: '#C6F432',
    primaryLight: '#E2FF8A',
    primaryDark: '#A8D61A',
    onPrimary: '#09090B',
    secondary: '#5FD4B5',
    background: '#09090B',
    surface: '#111114',
    surfaceVariant: '#1C2026',
    text: '#E6E8EB',
    textSecondary: '#9AA3AD',
    border: '#262B32',
    error: '#F97066',
    success: '#5FD4B5',
    warning: '#FDB022',
    overlay: 'rgba(0, 0, 0, 0.72)',
    accent: '#C6F432',
    onAccent: '#09090B',
    raised: '#16181C',
    line: '#22262C',
  },
  tokens: defaultTokens,
};

export const lightTheme: Theme = {
  name: 'light',
  colors: {
    primary: '#3F6212',
    primaryLight: '#4D7C0F',
    primaryDark: '#365314',
    onPrimary: '#FFFFFF',
    secondary: '#0F766E',
    background: '#F7F7F5',
    surface: '#FFFFFF',
    surfaceVariant: '#EEEFEC',
    text: '#0B0D10',
    textSecondary: '#59616B',
    border: '#DDDFDA',
    error: '#C4320A',
    success: '#0F766E',
    warning: '#B54708',
    overlay: 'rgba(9, 9, 11, 0.45)',
    accent: '#C6F432',
    onAccent: '#09090B',
    raised: '#FFFFFF',
    line: '#E4E5E1',
  },
  tokens: defaultTokens,
};

export const themes = {
  light: lightTheme,
  dark: darkTheme,
};

export type ThemeName = keyof typeof themes;
