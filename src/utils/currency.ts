/**
 * Format amount as Indian Rupees
 */
export const formatCurrency = (amount: number): string => {
  return `₹${amount.toFixed(2)}`;
};

/**
 * Format amount as Indian Rupees without decimals
 */
export const formatCurrencyShort = (amount: number): string => {
  return `₹${amount.toFixed(0)}`;
};

/**
 * Format large amounts with Indian number system (lakhs, crores)
 */
export const formatCurrencyIndian = (amount: number): string => {
  if (amount >= 10000000) { // 1 crore
    return `₹${(amount / 10000000).toFixed(1)}Cr`;
  } else if (amount >= 100000) { // 1 lakh
    return `₹${(amount / 100000).toFixed(1)}L`;
  } else if (amount >= 1000) { // 1 thousand
    return `₹${(amount / 1000).toFixed(1)}K`;
  }
  return formatCurrency(amount);
};

/**
 * Currency symbol
 */
export const CURRENCY_SYMBOL = '₹';

/**
 * Currency name
 */
export const CURRENCY_NAME = 'Indian Rupees';
