// Concept A · Compliance Console — navy and white, square edges, IBM Plex.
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
  sidebar: string;
  sidebarText: string;
  sidebarMuted: string;
  sidebarActive: string;
  accent: string;
  rule: string;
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

const square = { sm: '0', md: '0', lg: '0', xl: '0', '2xl': '0', pill: '0' };

export const defaultTokens: ThemeTokens = {
  fontSans: "'IBM Plex Sans', system-ui, sans-serif",
  fontMono: "'IBM Plex Mono', ui-monospace, monospace",
  fontDisplay: "'IBM Plex Sans', system-ui, sans-serif",
  radius: square,
};

export const lightTheme: Theme = {
  name: 'light',
  colors: {
    primary: '#1E3A5F',
    primaryLight: '#3A5A85',
    primaryDark: '#0F2540',
    onPrimary: '#FFFFFF',
    secondary: '#F5B83D',
    background: '#E8ECF1',
    surface: '#FFFFFF',
    surfaceVariant: '#F0F3F6',
    text: '#16202B',
    textSecondary: '#4A5562',
    border: '#C3CCD6',
    error: '#B42318',
    success: '#05603A',
    warning: '#B54708',
    overlay: 'rgba(15, 37, 64, 0.55)',
    sidebar: '#0F2540',
    sidebarText: '#E3EAF3',
    sidebarMuted: '#A9B8C9',
    sidebarActive: '#1E3A5F',
    accent: '#F5B83D',
    rule: '#16202B',
  },
  tokens: defaultTokens,
};

export const darkTheme: Theme = {
  name: 'dark',
  colors: {
    primary: '#F5B83D',
    primaryLight: '#F8CB6E',
    primaryDark: '#D99A1E',
    onPrimary: '#0F2540',
    secondary: '#9DB8FF',
    background: '#0A1726',
    surface: '#102236',
    surfaceVariant: '#16304B',
    text: '#E3EAF3',
    textSecondary: '#A9B8C9',
    border: '#2A4466',
    error: '#F97066',
    success: '#47CD89',
    warning: '#FDB022',
    overlay: 'rgba(0, 0, 0, 0.7)',
    sidebar: '#06101C',
    sidebarText: '#E3EAF3',
    sidebarMuted: '#8394A8',
    sidebarActive: '#16304B',
    accent: '#F5B83D',
    rule: '#3A5A85',
  },
  tokens: defaultTokens,
};

export const themes = {
  light: lightTheme,
  dark: darkTheme,
};

export type ThemeName = keyof typeof themes;
