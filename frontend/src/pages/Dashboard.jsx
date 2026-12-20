import React, { useEffect, useMemo, useState } from 'react';
import {
  Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Button, Box, Alert, Stack, MenuItem, Select, InputAdornment,
  Snackbar, Skeleton, IconButton, Tooltip, Chip,
} from '@mui/material';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useExpenses } from '../context/ExpensesContext';
import { useSettings } from '../context/SettingsContext';
import useConvertedExpenses from '../hooks/useConvertedExpenses';
import SummaryCards from '../components/SummaryCards';
import ExpenseCharts from '../components/ExpenseCharts';
import QuickAddChips from '../components/QuickAddChips';
import { CategoryIcon, categoryColor } from '../utils/categoryStyles';
import { downloadExpensesCsv } from '../utils/csv';
import { fetchCurrencies } from '../services/fx';
import { formatCurrency, FALLBACK_CURRENCIES } from '../utils/currency';
import api from '../services/api';

const todayISO = () => new Date().toISOString().slice(0, 10);

const SORT_OPTIONS = [
  { value: 'date_desc', label: 'Newest first' },
  { value: 'date_asc', label: 'Oldest first' },
  { value: 'amount_desc', label: 'Amount: high to low' },
  { value: 'amount_asc', label: 'Amount: low to high' },
];

const Dashboard = () => {
  const { expenses, loading, error: loadError, addExpense, deleteExpense } = useExpenses();
  const { preferredCurrency } = useSettings();
  const { convertedExpenses, ratesError } = useConvertedExpenses(expenses, preferredCurrency);

  const [categories, setCategories] = useState([]);
  const [currencies, setCurrencies] = useState(FALLBACK_CURRENCIES);
  const [form, setForm] = useState({
    description: '', amount: '', date: todayISO(), category: '', currency: preferredCurrency,
  });
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date_desc');
  const [snackbar, setSnackbar] = useState(null);

  useEffect(() => {
    api.get('/expenses/categories').then((res) => setCategories(res.data.categories || []));
    fetchCurrencies().then(setCurrencies);
  }, []);

  // Keep the add-expense form's default currency in step with the user's
  // preferred currency, without overwriting a choice they've already made.
  useEffect(() => {
    setForm((f) => (f.currency ? f : { ...f, currency: preferredCurrency }));
  }, [preferredCurrency]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const notify = (message, severity = 'success') => setSnackbar({ message, severity });

  const submitExpense = async (payload) => {
    try {
      await addExpense(payload);
      notify(`Added "${payload.description}"`);
      return true;
    } catch (err) {
      notify(err.response?.data?.detail || 'Could not add expense.', 'error');
      return false;
    }
  };

  const handleAdd = async () => {
    if (!form.description || !form.amount || !form.date) return;
    const ok = await submitExpense({
      description: form.description,
      amount: parseFloat(form.amount),
      date: form.date,
      category: form.category || undefined,
      currency: form.currency || preferredCurrency,
    });
    if (ok) setForm({ description: '', amount: '', date: todayISO(), category: '', currency: preferredCurrency });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleAdd();
  };

  const handleQuickAdd = (preset) => {
    submitExpense({
      description: preset.description,
      amount: preset.amount,
      date: todayISO(),
      currency: preferredCurrency,
    });
  };

  const handleDelete = async (id, description) => {
    try {
      await deleteExpense(id);
      notify(`Deleted "${description}"`);
    } catch (err) {
      notify(err.response?.data?.detail || 'Could not delete expense.', 'error');
    }
  };

  const handleExportCsv = () => {
    if (!visibleExpenses.length) {
      notify('Nothing to export yet.', 'error');
      return;
    }
    downloadExpensesCsv(visibleExpenses);
  };

  const visibleExpenses = useMemo(() => {
    let rows = [...convertedExpenses];
    if (categoryFilter !== 'All') rows = rows.filter((e) => e.category === categoryFilter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      rows = rows.filter((e) => e.description.toLowerCase().includes(q));
    }
    switch (sortBy) {
      case 'date_asc':
        rows.sort((a, b) => (a.date > b.date ? 1 : -1));
        break;
      case 'amount_desc':
        rows.sort((a, b) => b.convertedAmount - a.convertedAmount);
        break;
      case 'amount_asc':
        rows.sort((a, b) => a.convertedAmount - b.convertedAmount);
        break;
      default:
        rows.sort((a, b) => (a.date < b.date ? 1 : -1));
    }
    return rows;
  }, [convertedExpenses, categoryFilter, search, sortBy]);

  const categoryOptions = categories.length
    ? categories
    : Array.from(new Set(expenses.map((e) => e.category)));

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Your spending
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Log an expense below - categories are guessed automatically, and amounts in other
        currencies are converted to {preferredCurrency} for your totals.
      </Typography>

      {loadError && <Alert severity="error" sx={{ mb: 2 }}>{loadError}</Alert>}
      {ratesError && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Couldn't reach the live exchange-rate service - amounts logged in a different currency
          than {preferredCurrency} may show unconverted for now.
        </Alert>
      )}

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
        <Box sx={{ flex: 2, minWidth: 0 }}>
          <Box sx={{ mb: 2 }}>
            <QuickAddChips onQuickAdd={handleQuickAdd} disabled={loading} currency={preferredCurrency} />
          </Box>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            mb={3}
            sx={{ p: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}
          >
            <TextField
              label="Description" name="description" value={form.description}
              onChange={handleChange} onKeyDown={handleKeyDown} size="small" fullWidth
            />
            <TextField
              label="Amount" name="amount" type="number" value={form.amount}
              onChange={handleChange} onKeyDown={handleKeyDown} size="small" sx={{ minWidth: 110 }}
            />
            <Select name="currency" value={form.currency} onChange={handleChange} size="small" sx={{ minWidth: 100 }}>
              {currencies.map((c) => (
                <MenuItem key={c.code} value={c.code}>{c.code}</MenuItem>
              ))}
            </Select>
            <TextField
              label="Date" name="date" type="date" value={form.date} onChange={handleChange}
              size="small" InputLabelProps={{ shrink: true }} sx={{ minWidth: 150 }}
            />
            <Select name="category" value={form.category} onChange={handleChange} displayEmpty size="small" sx={{ minWidth: 140 }}>
              <MenuItem value="">Auto-detect</MenuItem>
              {categoryOptions.map((c) => (
                <MenuItem key={c} value={c}>{c}</MenuItem>
              ))}
            </Select>
            <Button variant="contained" onClick={handleAdd} disabled={loading}>Add</Button>
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center" mb={1.5}>
            <TextField
              placeholder="Search expenses" value={search} onChange={(e) => setSearch(e.target.value)}
              size="small" fullWidth
              InputProps={{ startAdornment: (<InputAdornment position="start"><SearchOutlinedIcon fontSize="small" /></InputAdornment>) }}
            />
            <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} size="small" sx={{ minWidth: 150 }}>
              <MenuItem value="All">All categories</MenuItem>
              {categoryOptions.map((c) => (<MenuItem key={c} value={c}>{c}</MenuItem>))}
            </Select>
            <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} size="small" sx={{ minWidth: 170 }}>
              {SORT_OPTIONS.map((o) => (<MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>))}
            </Select>
            <Tooltip title="Export visible rows as CSV">
              <IconButton onClick={handleExportCsv} size="small"><FileDownloadOutlinedIcon /></IconButton>
            </Tooltip>
          </Stack>

          <TableContainer sx={{ border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Description</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell align="right">—</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading && Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 5 }).map((__, j) => (<TableCell key={j}><Skeleton /></TableCell>))}
                  </TableRow>
                ))}
                {!loading && visibleExpenses.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        {expenses.length === 0
                          ? 'No expenses yet - add your first one above.'
                          : 'No expenses match your search or filter.'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
                {!loading && visibleExpenses.map((exp) => (
                  <TableRow key={exp.id} hover>
                    <TableCell>{exp.description}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        icon={<CategoryIcon category={exp.category} fontSize="small" />}
                        label={exp.category}
                        sx={{
                          bgcolor: `${categoryColor(exp.category)}1A`,
                          color: categoryColor(exp.category),
                          '& .MuiChip-icon': { color: categoryColor(exp.category) },
                        }}
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                      {formatCurrency(exp.amount, exp.currency)}
                      {exp.currency !== preferredCurrency && !exp.unconverted && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          ≈ {formatCurrency(exp.convertedAmount, preferredCurrency)}
                        </Typography>
                      )}
                      {exp.unconverted && (
                        <Typography variant="caption" color="warning.main" display="block">
                          not converted
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>{exp.date}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="Delete">
                        <IconButton size="small" onClick={() => handleDelete(exp.id, exp.description)}>
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        <Box sx={{ flex: 1, minWidth: { md: 280 } }}>
          <Stack spacing={1.5} sx={{ position: { md: 'sticky' }, top: { md: 88 } }}>
            <SummaryCards expenses={convertedExpenses} currency={preferredCurrency} />
            <ExpenseCharts expenses={convertedExpenses} currency={preferredCurrency} />
          </Stack>
        </Box>
      </Box>

      <Snackbar
        open={!!snackbar}
        autoHideDuration={3000}
        onClose={() => setSnackbar(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {snackbar && <Alert severity={snackbar.severity} onClose={() => setSnackbar(null)}>{snackbar.message}</Alert>}
      </Snackbar>
    </Box>
  );
};

export default Dashboard;
