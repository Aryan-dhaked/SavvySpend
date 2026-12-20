import React, { useMemo } from 'react';
import { AppBar, Toolbar, Typography, IconButton, Box, Tooltip, Button } from '@mui/material';
import { NavLink } from 'react-router-dom';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import SavingsOutlinedIcon from '@mui/icons-material/SavingsOutlined';
import { useExpenses } from '../context/ExpensesContext';
import { useSettings } from '../context/SettingsContext';
import useConvertedExpenses from '../hooks/useConvertedExpenses';
import BudgetProgress from './BudgetProgress';

const NAV_LINKS = [
  { to: '/', label: 'Dashboard' },
  { to: '/reports', label: 'Reports' },
  { to: '/settings', label: 'Settings' },
];

const Navbar = ({ mode, onToggleMode }) => {
  const { expenses } = useExpenses();
  const { preferredCurrency, monthlyBudget } = useSettings();

  const thisMonthExpenses = useMemo(() => {
    const now = new Date();
    return expenses.filter((e) => {
      const d = new Date(e.date);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    });
  }, [expenses]);

  const { total: spentThisMonth } = useConvertedExpenses(thisMonthExpenses, preferredCurrency);

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{ bgcolor: 'background.paper', color: 'text.primary', borderBottom: '1px solid', borderColor: 'divider' }}
    >
      <Toolbar sx={{ maxWidth: 1152, width: '100%', mx: 'auto', gap: 2, flexWrap: 'wrap', py: 1 }}>
        <SavingsOutlinedIcon sx={{ color: 'primary.main' }} />
        <Typography variant="h6" component="div" sx={{ fontFamily: '"Fraunces", serif', fontWeight: 600, mr: 2 }}>
          SavvySpend
        </Typography>

        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {NAV_LINKS.map((link) => (
            <Button
              key={link.to}
              component={NavLink}
              to={link.to}
              end={link.to === '/'}
              size="small"
              sx={{
                color: 'text.secondary',
                '&.active': { color: 'primary.main', fontWeight: 700 },
              }}
            >
              {link.label}
            </Button>
          ))}
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        <BudgetProgress spent={spentThisMonth} budget={monthlyBudget} currency={preferredCurrency} />

        <Tooltip title={mode === 'light' ? 'Switch to dark' : 'Switch to light'}>
          <IconButton onClick={onToggleMode} color="inherit" size="small">
            {mode === 'light' ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
          </IconButton>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
