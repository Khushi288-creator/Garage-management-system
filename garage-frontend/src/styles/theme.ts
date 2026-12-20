import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: { main: '#0B3D5C', contrastText: '#fff' },
    secondary: { main: '#E39B2B', contrastText: '#1b1406' },
    background: { default: '#F3F5F8', paper: '#ffffff' },
    success: { main: '#1F8A5B' },
    warning: { main: '#D97706' },
    error: { main: '#C2413B' },
    text: { primary: '#122033', secondary: '#5C6B7A' },
  },
  typography: {
    fontFamily: '"Manrope", "Segoe UI", sans-serif',
    h4: { fontWeight: 800, letterSpacing: -0.6 },
    h5: { fontWeight: 800 },
    h6: { fontWeight: 700 },
    button: { fontWeight: 700 },
  },
  shape: { borderRadius: 14 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', borderRadius: 12, paddingInline: 16 },
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none' } },
    },
    MuiOutlinedInput: {
      styleOverrides: { root: { borderRadius: 12 } },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            fontWeight: 700,
            color: '#5C6B7A',
            background: '#F8FAFC',
          },
        },
      },
    },
  },
});
