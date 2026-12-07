import { createTheme } from '@mui/material/styles';

// MUI theme matching the Tailwind tokens in tailwind.config.cjs, so MUI
// tables, dialogs, inputs and menus render in the same dark style as the rest
// of the app (they previously used MUI's default light theme).
const tokens = {
    page: '#0A0C10',
    section: '#0F1218',
    card: '#161A23',
    border: '#232836',
    borderStrong: '#2F3546',
    text: '#EDEFF4',
    textSecondary: '#9BA3B4',
    primary: '#5470FF',
    primaryDark: '#3350D6'
};

const theme = createTheme({
    palette: {
        mode: 'dark',
        primary: { main: tokens.primary, dark: tokens.primaryDark, contrastText: '#FFFFFF' },
        secondary: { main: '#A3ADC2' },
        success: { main: '#34D399' },
        warning: { main: '#F4B740' },
        error: { main: '#F87171' },
        info: { main: '#60A5FA' },
        background: { default: tokens.page, paper: tokens.card },
        text: { primary: tokens.text, secondary: tokens.textSecondary },
        divider: tokens.border
    },
    shape: { borderRadius: 12 },
    typography: {
        fontFamily: '"Inter Variable", Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
        h1: { fontWeight: 700, letterSpacing: '-0.02em' },
        h2: { fontWeight: 700, letterSpacing: '-0.02em' },
        h3: { fontWeight: 700, letterSpacing: '-0.015em' },
        h4: { fontWeight: 700, letterSpacing: '-0.015em' },
        h5: { fontWeight: 600 },
        h6: { fontWeight: 600 },
        button: { textTransform: 'none', fontWeight: 600 }
    },
    components: {
        MuiPaper: {
            styleOverrides: {
                root: { backgroundImage: 'none', border: `1px solid ${tokens.border}` }
            }
        },
        MuiCard: {
            styleOverrides: { root: { backgroundColor: tokens.card } }
        },
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: { root: { borderRadius: 10, paddingInline: 16 } }
        },
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    backgroundColor: tokens.card,
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: tokens.borderStrong },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#46506A' }
                }
            }
        },
        MuiTableContainer: {
            styleOverrides: { root: { backgroundColor: tokens.card } }
        },
        MuiTableCell: {
            styleOverrides: {
                root: { borderBottom: `1px solid ${tokens.border}` },
                head: { color: tokens.textSecondary, fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }
            }
        },
        MuiTableRow: {
            styleOverrides: { root: { '&:last-child td': { borderBottom: 0 }, '&:hover': { backgroundColor: 'rgba(255,255,255,0.02)' } } }
        },
        MuiChip: {
            styleOverrides: { root: { fontWeight: 600 } }
        },
        MuiDialog: {
            styleOverrides: { paper: { backgroundColor: tokens.section } }
        },
        MuiMenu: {
            styleOverrides: { paper: { backgroundColor: tokens.card } }
        },
        MuiTooltip: {
            styleOverrides: { tooltip: { backgroundColor: '#232836', fontSize: '0.75rem' } }
        }
    }
});

export default theme;
