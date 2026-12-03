import React, { useEffect, useMemo, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import App from './App.js';
import { store } from './store.js';
import './styles.css';

type ThemeMode = 'light' | 'dark';
const themeStorageKey = 'taskforge-theme-mode';
const initialThemeMode: ThemeMode = window.localStorage.getItem(themeStorageKey) === 'dark' ? 'dark' : 'light';
document.documentElement.dataset.theme = initialThemeMode;

function RootApp() {
  const [themeMode, setThemeMode] = useState<ThemeMode>(initialThemeMode);
  const theme = useMemo(() => createTheme({
    palette: {
      mode: themeMode,
      primary: { main: themeMode === 'dark' ? '#70bdf0' : '#2583c5' },
      secondary: { main: themeMode === 'dark' ? '#65c9a8' : '#36a98a' },
      background: themeMode === 'dark'
        ? { default: '#101820', paper: '#1b2833' }
        : { default: '#edf6fc', paper: '#ffffff' },
      ...(themeMode === 'dark' && {
        text: { primary: '#e8f1f7', secondary: '#a9bdca' },
        divider: '#344956',
      }),
    },
    shape: { borderRadius: 12 },
    typography: { fontFamily: '"Inter", "Segoe UI", sans-serif' },
  }), [themeMode]);

  useEffect(() => {
    window.localStorage.setItem(themeStorageKey, themeMode);
    document.documentElement.dataset.theme = themeMode;
  }, [themeMode]);

  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App
          themeMode={themeMode}
          onToggleTheme={() => setThemeMode((mode) => mode === 'light' ? 'dark' : 'light')}
        />
      </ThemeProvider>
    </Provider>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RootApp />
  </React.StrictMode>,
);
