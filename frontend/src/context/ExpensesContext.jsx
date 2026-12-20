import React, { createContext, useContext, useCallback, useEffect, useState } from 'react';
import api from '../services/api';

const ExpensesContext = createContext(null);

export function ExpensesProvider({ children }) {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/expenses/');
      setExpenses(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not load expenses. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addExpense = useCallback(
    async (payload) => {
      await api.post('/expenses/', payload);
      await refresh();
    },
    [refresh]
  );

  const deleteExpense = useCallback(
    async (id) => {
      await api.delete(`/expenses/${id}`);
      await refresh();
    },
    [refresh]
  );

  return (
    <ExpensesContext.Provider value={{ expenses, loading, error, refresh, addExpense, deleteExpense }}>
      {children}
    </ExpensesContext.Provider>
  );
}

export function useExpenses() {
  const ctx = useContext(ExpensesContext);
  if (!ctx) throw new Error('useExpenses must be used within an ExpensesProvider');
  return ctx;
}
