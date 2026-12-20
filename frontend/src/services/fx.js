import api from './api';
import { FALLBACK_CURRENCIES } from '../utils/currency';

const RATES_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes — rates don't need to be fetched on every render.
const ratesCache = new Map(); // base -> { rates, fetchedAt }
let currenciesCache = null;

export async function fetchRates(base) {
  const key = (base || 'INR').toUpperCase();
  const cached = ratesCache.get(key);
  if (cached && Date.now() - cached.fetchedAt < RATES_CACHE_TTL_MS) {
    return cached.rates;
  }
  try {
    const res = await api.get('/fx/rates', { params: { base: key } });
    const rates = res.data.rates || {};
    ratesCache.set(key, { rates, fetchedAt: Date.now() });
    return rates;
  } catch {
    // Network hiccup or the backend's upstream rate source is down — serve
    // stale cache if we have it, otherwise an empty object (caller should
    // treat that as "conversion unavailable" and fall back gracefully).
    return cached ? cached.rates : {};
  }
}

export async function fetchCurrencies() {
  if (currenciesCache) return currenciesCache;
  try {
    const res = await api.get('/fx/currencies');
    currenciesCache = res.data.currencies || FALLBACK_CURRENCIES;
    return currenciesCache;
  } catch {
    return FALLBACK_CURRENCIES;
  }
}

// rates is a {code: rateRelativeToBase} map, as returned by fetchRates(base).
export function convertAmount(amount, fromCurrency, toCurrency, rates) {
  const from = (fromCurrency || 'INR').toUpperCase();
  const to = (toCurrency || 'INR').toUpperCase();
  if (from === to) return amount;
  if (!rates || !rates[from] || !rates[to]) return null;
  const amountInBase = amount / rates[from];
  return amountInBase * rates[to];
}
