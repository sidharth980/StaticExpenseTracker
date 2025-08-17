import { Category, Account } from './types/Transaction';

export const CATEGORIES: Category[] = [
  'Food', 
  'Transport', 
  'Shopping', 
  'Entertainment', 
  'Bills', 
  'Healthcare', 
  'Education', 
  'Other'
];

export const ACCOUNTS: Account[] = [
  'Credit Card',
  'Digital Wallet', 
  'Cash', 
  'Debit Card', 
  'Bank Transfer', 
];

export const CATEGORY_COLORS: { [key: string]: string } = {
  'Food': '#3b82f6',
  'Transport': '#10b981',
  'Shopping': '#f59e0b',
  'Entertainment': '#8b5cf6',
  'Bills': '#ef4444',
  'Healthcare': '#06b6d4',
  'Education': '#84cc16',
  'Other': '#6b7280'
};