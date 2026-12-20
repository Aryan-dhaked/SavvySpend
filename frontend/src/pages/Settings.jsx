import React, { useEffect, useState } from 'react';
import { Box, Typography, TextField, MenuItem, Select, InputLabel, FormControl, Stack, Alert } from '@mui/material';
import { useSettings } from '../context/SettingsContext';
import { fetchCurrencies } from '../services/fx';
import { FALLBACK_CURRENCIES } from '../utils/currency';

const Settings = () => {
  const { preferredCurrency, setPreferredCurrency, monthlyBudget, setMonthlyBudget } = useSettings();
  const [currencies, setCurrencies] = useState(FALLBACK_CURRENCIES);
  const [budgetInput, setBudgetInput] = useState(monthlyBudget ?? '');

  useEffect(() => {
    fetchCurrencies().then(setCurrencies);
  }, []);

  const handleBudgetBlur = () => {
    const parsed = parseFloat(budgetInput);
    setMonthlyBudget(isNaN(parsed) || parsed <= 0 ? null : parsed);
  };

  return (
    <Box sx={{ maxWidth: 520 }}>
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        These preferences are stored on this device and apply across Dashboard and Reports.
      </Typography>

      <Stack spacing={3}>
        <Box sx={{ border: '1px solid', borderColor: 'divider', p: 2.5, bgcolor: 'background.paper' }}>
          <Typography variant="subtitle1" gutterBottom>
            Display currency
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Totals, charts, and the forecast are shown in this currency. Expenses logged in a
            different currency are converted automatically using live exchange rates.
          </Typography>
          <FormControl size="small" sx={{ minWidth: 220 }}>
            <InputLabel id="currency-label">Currency</InputLabel>
            <Select
              labelId="currency-label"
              label="Currency"
              value={preferredCurrency}
              onChange={(e) => setPreferredCurrency(e.target.value)}
            >
              {currencies.map((c) => (
                <MenuItem key={c.code} value={c.code}>
                  {c.symbol} {c.name} ({c.code})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Box sx={{ border: '1px solid', borderColor: 'divider', p: 2.5, bgcolor: 'background.paper' }}>
          <Typography variant="subtitle1" gutterBottom>
            Monthly budget
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Optional. Set a monthly spending limit to see a progress indicator in the header and
            on Reports. Leave empty to hide it.
          </Typography>
          <TextField
            label={`Budget (${preferredCurrency})`}
            type="number"
            size="small"
            value={budgetInput}
            onChange={(e) => setBudgetInput(e.target.value)}
            onBlur={handleBudgetBlur}
            sx={{ minWidth: 220 }}
          />
        </Box>

        <Alert severity="info" variant="outlined">
          Currency and budget are saved per browser, not per account — there's no login system yet,
          so clearing your browser data will reset these.
        </Alert>
      </Stack>
    </Box>
  );
};

export default Settings;
