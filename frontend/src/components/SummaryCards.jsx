import React from 'react';
import { Box, Typography } from '@mui/material';
import { formatCurrency } from '../utils/currency';

const Tile = ({ label, value, accent }) => (
  <Box
    sx={{
      flex: 1,
      minWidth: 0,
      px: 2,
      py: 1.5,
      bgcolor: 'background.paper',
      border: '1px solid',
      borderColor: 'divider',
      borderLeftWidth: '3px',
      borderLeftColor: accent,
    }}
  >
    <Typography variant="body2" color="text.secondary" noWrap>
      {label}
    </Typography>
    <Typography
      variant="h5"
      sx={{ fontFamily: '"Inter", sans-serif', fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}
    >
      {value}
    </Typography>
  </Box>
);

// Expects `expenses` already converted to a single currency (each item
// carrying `convertedAmount`), and the currency code to format with.
const SummaryCards = ({ expenses, currency = 'INR' }) => {
  const amountOf = (e) => (e.convertedAmount ?? e.amount);
  const total = expenses.reduce((sum, e) => sum + amountOf(e), 0);
  const now = new Date();
  const thisMonth = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });
  const monthTotal = thisMonth.reduce((sum, e) => sum + amountOf(e), 0);
  const avg = expenses.length ? total / expenses.length : 0;

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
      <Tile label="This month" value={formatCurrency(monthTotal, currency)} accent="primary.main" />
      <Tile label="All time" value={formatCurrency(total, currency)} accent="secondary.main" />
      <Tile label="Transactions" value={expenses.length} accent="success.main" />
      <Tile label="Avg. per expense" value={formatCurrency(avg, currency)} accent="text.secondary" />
    </Box>
  );
};

export default SummaryCards;
