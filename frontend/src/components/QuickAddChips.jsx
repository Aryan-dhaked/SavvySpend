import React from 'react';
import { Chip, Stack, Typography } from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { formatCurrency } from '../utils/currency';

// Common recurring expenses a person logs over and over — one click fills
// the form (and submits) instead of retyping the same thing each time.
// Amounts are illustrative in whatever the user's preferred currency is.
export const QUICK_ADD_PRESETS = [
  { label: 'Coffee', description: 'Coffee', amount: 5 },
  { label: 'Lunch', description: 'Lunch', amount: 12 },
  { label: 'Groceries', description: 'Groceries', amount: 45 },
  { label: 'Fuel', description: 'Fuel', amount: 30 },
  { label: 'Transit fare', description: 'Transit fare', amount: 3 },
];

const QuickAddChips = ({ onQuickAdd, disabled, currency = 'INR' }) => (
  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
    <Typography variant="body2" color="text.secondary">
      Quick add:
    </Typography>
    {QUICK_ADD_PRESETS.map((preset) => (
      <Chip
        key={preset.label}
        icon={<AddCircleOutlineIcon fontSize="small" />}
        label={`${preset.label} . ${formatCurrency(preset.amount, currency, { maximumFractionDigits: 0 })}`}
        onClick={() => onQuickAdd(preset)}
        disabled={disabled}
        variant="outlined"
        size="small"
      />
    ))}
  </Stack>
);

export default QuickAddChips;
