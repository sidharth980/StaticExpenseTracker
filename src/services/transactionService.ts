import { supabase } from '../lib/supabase';
import { Transaction } from '../types/Transaction';

export interface TransactionRow {
  id: number;
  date: string;
  description?: string;
  amount: number;
  category: string;
  account: string;
  is_split: boolean;
  created_at?: string;
  updated_at?: string;
}

// Convert database row to Transaction type
const mapRowToTransaction = (row: TransactionRow): Transaction => ({
  id: row.id,
  date: row.date,
  description: row.description,
  amount: row.amount,
  category: row.category,
  account: row.account,
  isSplit: row.is_split,
});

// Convert Transaction to database row
const mapTransactionToRow = (transaction: Omit<Transaction, 'id'>): Omit<TransactionRow, 'id' | 'created_at' | 'updated_at'> => ({
  date: transaction.date,
  description: transaction.description,
  amount: transaction.amount,
  category: transaction.category,
  account: transaction.account,
  is_split: transaction.isSplit,
});

export const transactionService = {
  // Get all transactions
  async getAllTransactions(): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch transactions: ${error.message}`);
    }

    return data.map(mapRowToTransaction);
  },

  // Add a new transaction
  async addTransaction(transaction: Omit<Transaction, 'id'>): Promise<Transaction> {
    const { data, error } = await supabase
      .from('transactions')
      .insert([mapTransactionToRow(transaction)])
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to add transaction: ${error.message}`);
    }

    return mapRowToTransaction(data);
  },

  // Update a transaction
  async updateTransaction(id: number, updates: Partial<Omit<Transaction, 'id'>>): Promise<Transaction> {
    const updateData: Partial<Omit<TransactionRow, 'id' | 'created_at' | 'updated_at'>> = {};
    
    if (updates.date) updateData.date = updates.date;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.amount !== undefined) updateData.amount = updates.amount;
    if (updates.category) updateData.category = updates.category;
    if (updates.account) updateData.account = updates.account;
    if (updates.isSplit !== undefined) updateData.is_split = updates.isSplit;

    const { data, error } = await supabase
      .from('transactions')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update transaction: ${error.message}`);
    }

    return mapRowToTransaction(data);
  },

  // Delete a transaction
  async deleteTransaction(id: number): Promise<void> {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(`Failed to delete transaction: ${error.message}`);
    }
  },

  // Clear all transactions
  async clearAllTransactions(): Promise<void> {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .neq('id', 0); // Delete all rows

    if (error) {
      throw new Error(`Failed to clear transactions: ${error.message}`);
    }
  },

  // Bulk import transactions
  async importTransactions(transactions: Omit<Transaction, 'id'>[]): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from('transactions')
      .insert(transactions.map(mapTransactionToRow))
      .select();

    if (error) {
      throw new Error(`Failed to import transactions: ${error.message}`);
    }

    return data.map(mapRowToTransaction);
  },

  // Get transactions by date range
  async getTransactionsByDateRange(startDate: string, endDate: string): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch transactions by date range: ${error.message}`);
    }

    return data.map(mapRowToTransaction);
  },

  // Get transactions by category
  async getTransactionsByCategory(category: string): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('category', category)
      .order('date', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch transactions by category: ${error.message}`);
    }

    return data.map(mapRowToTransaction);
  },
};
