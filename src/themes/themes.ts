// Concept B · Batch Notebook — warm paper, forest green, Fraunces headings.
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
  paper: string;
  chip: string;
  muted: string;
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
  fontSans: "'DM Sans', system-ui, sans-serif",
  fontMono: "'JetBrains Mono', ui-monospace, monospace",
  fontDisplay: "Fraunces, Georgia, serif",
  radius: { sm: '6px', md: '8px', lg: '12px', xl: '18px', '2xl': '18px', pill: '999px' },
};

export const lightTheme: Theme = {
  name: 'light',
  colors: {
    primary: '#2F5D3A',
    primaryLight: '#4C7D56',
    primaryDark: '#1F4228',
    onPrimary: '#FFFFFF',
    secondary: '#7A4FB5',
    background: '#F6F1E7',
    surface: '#FFFDF8',
    surfaceVariant: '#EFE8DA',
    text: '#15191E',
    textSecondary: '#525B66',
    border: '#E4DCCB',
    error: '#B42318',
    success: '#2F7A3F',
    warning: '#B54708',
    overlay: 'rgba(21, 25, 30, 0.45)',
    paper: '#FFFDF8',
    chip: '#EAE2D1',
    muted: '#8A939D',
  },
  tokens: defaultTokens,
};

export const darkTheme: Theme = {
  name: 'dark',
  colors: {
    primary: '#9BC79B',
    primaryLight: '#B9DAB9',
    primaryDark: '#7AAE7A',
    onPrimary: '#10170F',
    secondary: '#C4A5F0',
    background: '#14120E',
    surface: '#1D1A15',
    surfaceVariant: '#29251E',
    text: '#F2EDE3',
    textSecondary: '#ABA493',
    border: '#38322A',
    error: '#F97066',
    success: '#7FCB8C',
    warning: '#F0A050',
    overlay: 'rgba(0, 0, 0, 0.65)',
    paper: '#1D1A15',
    chip: '#2F2A22',
    muted: '#7C766A',
  },
  tokens: defaultTokens,
};

export const themes = {
  light: lightTheme,
  dark: darkTheme,
};

export type ThemeName = keyof typeof themes;
