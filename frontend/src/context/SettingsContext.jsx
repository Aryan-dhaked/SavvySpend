import React, { createContext, useContext, useEffect, useState } from 'react';

const SettingsContext = createContext(null);

const CURRENCY_KEY = 'savvyspend.preferred-currency';
const BUDGET_KEY = 'savvyspend.monthly-budget';

function readStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function SettingsProvider({ children }) {
  const [preferredCurrency, setPreferredCurrency] = useState(() => readStored(CURRENCY_KEY, 'INR'));
  const [monthlyBudget, setMonthlyBudget] = useState(() => readStored(BUDGET_KEY, null));

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_KEY, JSON.stringify(preferredCurrency));
    } catch {
      // Storage unavailable (private browsing, etc.) — setting just won't persist across reloads.
    }
  }, [preferredCurrency]);

  useEffect(() => {
    try {
      localStorage.setItem(BUDGET_KEY, JSON.stringify(monthlyBudget));
    } catch {
      // Same as above — non-critical.
    }
  }, [monthlyBudget]);

  return (
    <SettingsContext.Provider value={{ preferredCurrency, setPreferredCurrency, monthlyBudget, setMonthlyBudget }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within a SettingsProvider');
  return ctx;
}
