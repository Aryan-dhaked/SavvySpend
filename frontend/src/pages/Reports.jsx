import React, { useEffect, useState } from 'react';
import { Box, Typography, Alert, Skeleton, Stack } from '@mui/material';
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined';
import api from '../services/api';
import { useExpenses } from '../context/ExpensesContext';
import { useSettings } from '../context/SettingsContext';
import useConvertedExpenses from '../hooks/useConvertedExpenses';
import ExpenseCharts from '../components/ExpenseCharts';
import SummaryCards from '../components/SummaryCards';
import { formatCurrency } from '../utils/currency';

const Reports = () => {
  const { expenses, loading } = useExpenses();
  const { preferredCurrency } = useSettings();
  const { convertedExpenses, ratesError } = useConvertedExpenses(expenses, preferredCurrency);

  const [forecast, setForecast] = useState(null);
  const [forecastLoading, setForecastLoading] = useState(true);
  const [forecastError, setForecastError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setForecastLoading(true);
    setForecastError('');
    api
      .get('/ml/forecast', { params: { currency: preferredCurrency } })
      .then((res) => {
        if (!cancelled) setForecast(res.data);
      })
      .catch((err) => {
        if (!cancelled) setForecastError(err.response?.data?.detail || 'Could not reach the forecasting service.');
      })
      .finally(() => {
        if (!cancelled) setForecastLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [preferredCurrency, expenses.length]);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Reports
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        A deeper look at your spending, plus a forecast built automatically from your own history —
        nothing to train or configure.
      </Typography>

      {ratesError && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Couldn't reach the live exchange-rate service — amounts logged in a different currency than{' '}
          {preferredCurrency} may not be converted right now.
        </Alert>
      )}

      <Box sx={{ mb: 3 }}>
        <SummaryCards expenses={convertedExpenses} currency={preferredCurrency} />
      </Box>

      <Box sx={{ border: '1px solid', borderColor: 'divider', p: 3, bgcolor: 'background.paper', mb: 3 }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
          <TrendingUpOutlinedIcon color="primary" fontSize="small" />
          <Typography variant="h6">Next month's forecast</Typography>
        </Stack>

        {forecastLoading && <Skeleton variant="rounded" height={64} />}

        {!forecastLoading && forecastError && <Alert severity="error">{forecastError}</Alert>}

        {!forecastLoading && !forecastError && forecast && forecast.forecast && (
          <Box>
            <Typography
              variant="h3"
              sx={{ fontVariantNumeric: 'tabular-nums', fontFamily: '"Inter", sans-serif', fontWeight: 700 }}
            >
              {formatCurrency(forecast.forecast.amount, preferredCurrency)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Projected total for {forecast.forecast.month}, based on a trend line across{' '}
              {forecast.data_points} months of your logged expenses.
            </Typography>
          </Box>
        )}

        {!forecastLoading && !forecastError && forecast && !forecast.forecast && (
          <Alert severity="info">{forecast.message}</Alert>
        )}
      </Box>

      {loading ? (
        <Skeleton variant="rounded" height={300} />
      ) : (
        <ExpenseCharts expenses={convertedExpenses} currency={preferredCurrency} />
      )}
    </Box>
  );
};

export default Reports;
