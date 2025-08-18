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
  user_id: string;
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

// Convert Transaction to database row (user_id will be set by trigger)
const mapTransactionToRow = (transaction: Omit<Transaction, 'id'>): Omit<TransactionRow, 'id' | 'user_id' | 'created_at' | 'updated_at'> => ({
  date: transaction.date,
  description: transaction.description,
  amount: transaction.amount,
  category: transaction.category,
  account: transaction.account,
  is_split: transaction.isSplit,
});

// Helper function to check if user is authenticated
const checkAuth = async () => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) {
    throw new Error(`Authentication error: ${error.message}`);
  }
  if (!user) {
    throw new Error('You must be logged in to access transactions');
  }
  return user;
};

export const transactionService = {
  // Get all transactions for the authenticated user
  async getAllTransactions(): Promise<Transaction[]> {
    await checkAuth(); // Ensure user is authenticated
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch transactions: ${error.message}`);
    }

    return data.map(mapRowToTransaction);
  },

  // Add a new transaction for the authenticated user
  async addTransaction(transaction: Omit<Transaction, 'id'>): Promise<Transaction> {
    await checkAuth(); // Ensure user is authenticated
    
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

  // Update a transaction (user can only update their own transactions due to RLS)
  async updateTransaction(id: number, updates: Partial<Omit<Transaction, 'id'>>): Promise<Transaction> {
    await checkAuth(); // Ensure user is authenticated
    
    const updateData: Partial<Omit<TransactionRow, 'id' | 'user_id' | 'created_at' | 'updated_at'>> = {};
    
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

  // Delete a transaction (user can only delete their own transactions due to RLS)
  async deleteTransaction(id: number): Promise<void> {
    await checkAuth(); // Ensure user is authenticated
    
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(`Failed to delete transaction: ${error.message}`);
    }
  },

  // Clear all transactions for the authenticated user
  async clearAllTransactions(): Promise<void> {
    await checkAuth(); // Ensure user is authenticated
    
    const { error } = await supabase
      .from('transactions')
      .delete()
      .neq('id', 0); // Delete all rows

    if (error) {
      throw new Error(`Failed to clear transactions: ${error.message}`);
    }
  },

  // Bulk import transactions for the authenticated user
  async importTransactions(transactions: Omit<Transaction, 'id'>[]): Promise<Transaction[]> {
    await checkAuth(); // Ensure user is authenticated
    
    const { data, error } = await supabase
      .from('transactions')
      .insert(transactions.map(mapTransactionToRow))
      .select();

    if (error) {
      throw new Error(`Failed to import transactions: ${error.message}`);
    }

    return data.map(mapRowToTransaction);
  },

  // Get transactions by date range for the authenticated user
  async getTransactionsByDateRange(startDate: string, endDate: string): Promise<Transaction[]> {
    await checkAuth(); // Ensure user is authenticated
    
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

  // Get transactions by category for the authenticated user
  async getTransactionsByCategory(category: string): Promise<Transaction[]> {
    await checkAuth(); // Ensure user is authenticated
    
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
