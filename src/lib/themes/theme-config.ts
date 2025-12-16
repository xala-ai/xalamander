export type ThemeName = 'viceCity' | 'light' | 'executive';

export interface Theme {
  name: ThemeName;
  label: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    foreground: string;
    card: string;
    accent: string;
    border: string;
    muted: string;
  };
  gradients: {
    primary: string;
    secondary: string;
    accent: string;
  };
  fonts: {
    body: string;
    heading: string;
  };
}

export const themes: Record<ThemeName, Theme> = {
  viceCity: {
    name: 'viceCity',
    label: 'Vice City',
    colors: {
      primary: '#ff6ac1',
      secondary: '#0bd3d3',
      background: '#0a1929',
      foreground: '#ffffff',
      card: '#1a2b3c',
      accent: '#ff71ce',
      border: '#2a3b4c',
      muted: '#8494a5',
    },
    gradients: {
      primary: 'linear-gradient(135deg, #ff6ac1 0%, #ff71ce 100%)',
      secondary: 'linear-gradient(135deg, #0bd3d3 0%, #10eaea 100%)',
      accent: 'linear-gradient(135deg, #b967ff 0%, #7b61ff 100%)',
    },
    fonts: {
      body: 'var(--font-geist-sans), system-ui, sans-serif',
      heading: 'var(--font-geist-sans), system-ui, sans-serif',
    },
  },
  light: {
    name: 'light',
    label: 'Light',
    colors: {
      primary: '#ff71ce',
      secondary: '#10eaea',
      background: '#f8fafc',
      foreground: '#1e293b',
      card: '#ffffff',
      accent: '#ff71ce',
      border: '#e2e8f0',
      muted: '#94a3b8',
    },
    gradients: {
      primary: 'linear-gradient(135deg, #ff71ce 0%, #ff9adb 100%)',
      secondary: 'linear-gradient(135deg, #10eaea 0%, #7df9f9 100%)',
      accent: 'linear-gradient(135deg, #b967ff 0%, #7b61ff 100%)',
    },
    fonts: {
      body: 'var(--font-geist-sans), system-ui, sans-serif',
      heading: 'var(--font-geist-sans), system-ui, sans-serif',
    },
  },
  executive: {
    name: 'executive',
    label: 'Executive',
    colors: {
      primary: '#9e7f5e',
      secondary: '#b30c00',
      background: '#f2ede8',
      foreground: '#3a2f29',
      card: '#ffffff',
      accent: '#d4b483',
      border: '#dbd0c3',
      muted: '#8c7c6f',
    },
    gradients: {
      primary: 'linear-gradient(135deg, #9e7f5e 0%, #c8a97e 100%)',
      secondary: 'linear-gradient(135deg, #b30c00 0%, #d94c41 100%)',
      accent: 'linear-gradient(135deg, #d4b483 0%, #e5cfa3 100%)',
    },
    fonts: {
      body: 'var(--font-geist-sans), Georgia, serif',
      heading: 'var(--font-geist-sans), Georgia, serif',
    },
  },
}; 