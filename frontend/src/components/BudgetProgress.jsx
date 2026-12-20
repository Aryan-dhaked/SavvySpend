import React from 'react';
import { Box, LinearProgress, Typography } from '@mui/material';
import { formatCurrency } from '../utils/currency';

// Renders nothing if no budget is set — this is an opt-in feature, not a
// nag screen for people who haven't configured one yet.
const BudgetProgress = ({ spent, budget, currency }) => {
  if (!budget || budget <= 0) return null;

  const pct = Math.min((spent / budget) * 100, 100);
  const over = spent > budget;

  return (
    <Box sx={{ minWidth: 160 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.25 }}>
        <Typography variant="caption" color="text.secondary">
          This month
        </Typography>
        <Typography variant="caption" color={over ? 'error.main' : 'text.secondary'} sx={{ fontWeight: 600 }}>
          {formatCurrency(spent, currency)} / {formatCurrency(budget, currency)}
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={pct}
        color={over ? 'error' : 'primary'}
        sx={{ height: 6, borderRadius: 3 }}
      />
    </Box>
  );
};

export default BudgetProgress;
