import React, { useEffect, useMemo, useState } from 'react';
import { CssBaseline, Container, Box, ThemeProvider } from '@mui/material';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Dashboard from './pages/Dashboard';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import createAppTheme from './theme';
import { SettingsProvider } from './context/SettingsContext';
import { ExpensesProvider } from './context/ExpensesContext';

const STORAGE_KEY = 'savvyspend.theme-mode';

function App() {
  const [mode, setMode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Private browsing / storage disabled: theme just won't persist across reloads.
    }
  }, [mode]);

  const theme = useMemo(() => createAppTheme(mode), [mode]);
  const toggleMode = () => setMode((m) => (m === 'light' ? 'dark' : 'light'));

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SettingsProvider>
        <ExpensesProvider>
          <BrowserRouter>
            <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
              <Navbar mode={mode} onToggleMode={toggleMode} />
              <Container maxWidth="lg" sx={{ flexGrow: 1 }}>
                <Box mt={4} mb={2}>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/settings" element={<Settings />} />
                  </Routes>
                </Box>
              </Container>
              <Footer />
            </Box>
          </BrowserRouter>
        </ExpensesProvider>
      </SettingsProvider>
    </ThemeProvider>
  );
}

export default App;
