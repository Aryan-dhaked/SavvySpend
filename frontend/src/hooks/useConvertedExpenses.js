import { useEffect, useMemo, useState } from 'react';
import { fetchRates, convertAmount } from '../services/fx';

// Converts each expense's amount into `targetCurrency` using live rates, so
// totals/charts are meaningful even when expenses were logged in different
// currencies. If an expense can't be converted (rates unavailable for it),
// it's flagged rather than silently dropped or wrongly summed.
export default function useConvertedExpenses(expenses, targetCurrency) {
  const [rates, setRates] = useState({});
  const [ratesError, setRatesError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchRates(targetCurrency).then((r) => {
      if (cancelled) return;
      setRates(r);
      setRatesError(Object.keys(r).length === 0);
    });
    return () => {
      cancelled = true;
    };
  }, [targetCurrency]);

  const converted = useMemo(() => {
    return expenses.map((e) => {
      const convertedAmount = convertAmount(e.amount, e.currency, targetCurrency, rates);
      return {
        ...e,
        convertedAmount: convertedAmount === null ? e.amount : convertedAmount,
        unconverted: convertedAmount === null && (e.currency || 'INR').toUpperCase() !== targetCurrency.toUpperCase(),
      };
    });
  }, [expenses, rates, targetCurrency]);

  const total = useMemo(() => converted.reduce((sum, e) => sum + e.convertedAmount, 0), [converted]);

  return { convertedExpenses: converted, total, ratesError };
}
