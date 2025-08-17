export interface Transaction {
  id: number;
  date: string;
  description?: string;
  amount: number;
  category: string;
  account: string;
  isSplit: boolean;
}

export type Category = 
  | 'Food'
  | 'Transport'
  | 'Shopping'
  | 'Entertainment'
  | 'Bills'
  | 'Healthcare'
  | 'Education'
  | 'Other';

export type Account = 
  | 'Cash'
  | 'Credit Card'
  | 'Debit Card'
  | 'Bank Transfer'
  | 'Digital Wallet';

export interface TransactionFormData {
  date: string;
  description: string;
  amount: string;
  category: Category | '';
  account: Account | '';
  isSplit: boolean;
}

export interface CategoryTotal {
  [category: string]: number;
}

export interface SplitStatus {
  totalSplit: number;
  myShare: number;
  message: string;
}
