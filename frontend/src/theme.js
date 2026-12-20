import { createTheme } from '@mui/material/styles';

// A personal finance ledger, not an enterprise SaaS dashboard: a cool,
// paper-and-ink palette (sage background, deep pine accent) instead of the
// default MUI blue, with a serif display face reserved for words — numbers
// stay in Inter with tabular figures so columns of amounts line up.

const palette = {
  light: {
    mode: 'light',
    background: { default: '#F4F6F4', paper: '#FFFFFF' },
    text: { primary: '#16211D', secondary: '#5E6F69' },
    primary: { main: '#0F6659', contrastText: '#FFFFFF' },
    secondary: { main: '#C77D3B', contrastText: '#FFFFFF' },
    divider: '#DDE4E1',
    error: { main: '#B5483F' },
    success: { main: '#1E8F6F' },
  },
  dark: {
    mode: 'dark',
    background: { default: '#0E1512', paper: '#161F1B' },
    text: { primary: '#EDF2F0', secondary: '#9DB0A8' },
    primary: { main: '#2BBFA3', contrastText: '#0A1512' },
    secondary: { main: '#E0995B', contrastText: '#241506' },
    divider: '#263430',
    error: { main: '#E3796E' },
    success: { main: '#3FCB9C' },
  },
};

export const CATEGORY_COLORS = {
  'Food & Drink': '#C77D3B',
  Transport: '#3C7CA6',
  Housing: '#7A5EA8',
  Subscriptions: '#B14F6F',
  Health: '#1E8F6F',
  Shopping: '#A6893C',
  Entertainment: '#5E6FA8',
  Travel: '#4F9EA0',
  Other: '#6E7F78',
};

export function createAppTheme(mode) {
  const p = palette[mode] || palette.light;
  return createTheme({
    palette: p,
    shape: { borderRadius: 8 },
    typography: {
      fontFamily: '"Inter", "Helvetica Neue", Arial, sans-serif',
      h1: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
      h2: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
      h3: { fontFamily: '"Fraunces", serif', fontWeight: 600, letterSpacing: '-0.01em' },
      h4: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
      h5: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
      h6: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: { backgroundImage: 'none' },
        },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: ({ theme }) => ({
            border: `1px solid ${theme.palette.divider}`,
          }),
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 8 },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: ({ theme }) => ({
            borderColor: theme.palette.divider,
          }),
        },
      },
      MuiChip: {
        styleOverrides: { root: { fontWeight: 500 } },
      },
    },
  });
}

export default createAppTheme;
