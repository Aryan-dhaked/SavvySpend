// Static fallback in case the backend's /api/fx/currencies call hasn't
// resolved yet (or fails) — keeps the currency dropdown usable regardless.
export const FALLBACK_CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
];

// A reasonable locale per currency so amounts render the way a person using
// that currency would expect (symbol position, grouping, decimals).
const LOCALE_BY_CURRENCY = {
  INR: 'en-IN',
  USD: 'en-US',
  EUR: 'en-IE',
  GBP: 'en-GB',
  JPY: 'ja-JP',
  AUD: 'en-AU',
  CAD: 'en-CA',
  SGD: 'en-SG',
  AED: 'ar-AE',
  CNY: 'zh-CN',
};

export function formatCurrency(amount, currencyCode, { maximumFractionDigits = 2 } = {}) {
  const code = (currencyCode || 'INR').toUpperCase();
  const locale = LOCALE_BY_CURRENCY[code] || undefined;
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency: code, maximumFractionDigits }).format(
      amount || 0
    );
  } catch {
    // Unknown currency code to Intl — fall back to a plain number with the code.
    return `${(amount || 0).toFixed(maximumFractionDigits)} ${code}`;
  }
}
