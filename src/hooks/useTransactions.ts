import { useState, useCallback, useMemo, useEffect } from 'react';
import { Transaction, SplitStatus, CategoryTotal } from '../types/Transaction';
import { transactionService } from '../services/transactionService';
import { useAuth } from '../contexts/AuthContext';

const STORAGE_KEY = 'expense-tracker-data';
const BACKUP_KEY = 'expense-tracker-backup';

export const useTransactions = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load transactions from Supabase when user is authenticated
  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setLoading(false);
      setError(null);
      return;
    }
    const loadTransactions = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // First try to load from Supabase
        const supabaseTransactions = await transactionService.getAllTransactions();
        
        // If no transactions in Supabase, check localStorage for migration
        if (supabaseTransactions.length === 0) {
          const stored = localStorage.getItem(STORAGE_KEY);
          const backup = localStorage.getItem(BACKUP_KEY) || sessionStorage.getItem(BACKUP_KEY);
          
          let localTransactions: Transaction[] = [];
          
          // Try main storage first
          if (stored) {
            try {
              const parsedStored = JSON.parse(stored);
              if (Array.isArray(parsedStored)) {
                localTransactions = parsedStored;
              }
            } catch (error) {
              console.error('Error parsing stored data:', error);
            }
          }
          
          // Try backup if no main storage
          if (localTransactions.length === 0 && backup) {
            try {
              const parsedBackup = JSON.parse(backup);
              if (Array.isArray(parsedBackup) && parsedBackup.length > 0) {
                const shouldMigrate = window.confirm(
                  `Found ${parsedBackup.length} transaction${parsedBackup.length === 1 ? '' : 's'} from localStorage. Would you like to migrate them to Supabase?`
                );
                if (shouldMigrate) {
                  localTransactions = parsedBackup;
                }
              }
            } catch (error) {
              console.error('Error parsing backup data:', error);
            }
          }
          
          // Migrate localStorage data to Supabase if found
          if (localTransactions.length > 0) {
            const shouldMigrate = localTransactions.length > 0 && !stored ? true : 
              window.confirm(
                `Found ${localTransactions.length} transaction${localTransactions.length === 1 ? '' : 's'} in localStorage. Would you like to migrate them to Supabase?`
              );
            
            if (shouldMigrate) {
              try {
                const migratedTransactions = await transactionService.importTransactions(
                  localTransactions.map(({ id, ...transaction }) => transaction)
                );
                setTransactions(migratedTransactions);
                
                // Clean up localStorage after successful migration
                localStorage.removeItem(STORAGE_KEY);
                localStorage.removeItem(BACKUP_KEY);
                sessionStorage.removeItem(BACKUP_KEY);
                
                return;
              } catch (migrateError) {
                console.error('Error migrating transactions:', migrateError);
                setError('Failed to migrate local transactions to Supabase');
              }
            }
          }
        }
        
        setTransactions(supabaseTransactions);
      } catch (err) {
        console.error('Error loading transactions:', err);
        setError(err instanceof Error ? err.message : 'Failed to load transactions');
      } finally {
        setLoading(false);
      }
    };

    loadTransactions();
  }, [user]);

  const addTransaction = useCallback(async (transaction: Omit<Transaction, 'id'>) => {
    try {
      setError(null);
      const newTransaction = await transactionService.addTransaction(transaction);
      setTransactions(prev => {
        const updated = [...prev, newTransaction];
        return updated.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      });
      return newTransaction;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add transaction';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  const deleteTransaction = useCallback(async (id: number) => {
    try {
      setError(null);
      await transactionService.deleteTransaction(id);
      setTransactions(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete transaction';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  const clearAllTransactions = useCallback(async () => {
    try {
      setError(null);
      await transactionService.clearAllTransactions();
      setTransactions([]);
      // Also clear backup from both storages
      localStorage.removeItem(BACKUP_KEY);
      sessionStorage.removeItem(BACKUP_KEY);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to clear transactions';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  const importTransactions = useCallback(async (newTransactions: Omit<Transaction, 'id'>[]) => {
    try {
      setError(null);
      const importedTransactions = await transactionService.importTransactions(newTransactions);
      setTransactions(prev => {
        const updated = [...prev, ...importedTransactions];
        return updated.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      });
      return importedTransactions;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to import transactions';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  // Computed values
  const totalSpent = useMemo(() => {
    return transactions.reduce((sum, t) => {
      const amount = t.isSplit ? t.amount / 2 : t.amount;
      return sum + amount;
    }, 0);
  }, [transactions]);

  const splitStatus = useMemo((): SplitStatus => {
    const splitTransactions = transactions.filter(t => t.isSplit);
    const totalSplit = splitTransactions.reduce((sum, t) => sum + t.amount, 0);
    const myShare = totalSplit / 2;

    return {
      totalSplit,
      myShare,
      message: myShare === 0 ? 'Even split' : 'Each person owes for split expenses'
    };
  }, [transactions]);

  const getCategoryTotals = useCallback((month?: string, splitOnly?: boolean): CategoryTotal => {
    let filteredTransactions = transactions;

    if (month) {
      const [year, monthNum] = month.split('-');
      filteredTransactions = transactions.filter(t => {
        const tDate = new Date(t.date);
        return tDate.getFullYear().toString() === year && 
               (tDate.getMonth() + 1).toString().padStart(2, '0') === monthNum;
      });
    }

    if (splitOnly) {
      filteredTransactions = filteredTransactions.filter(t => t.isSplit);
    }

    return filteredTransactions.reduce((acc, t) => {
      const amount = t.isSplit ? t.amount / 2 : t.amount;
      acc[t.category] = (acc[t.category] || 0) + amount;
      return acc;
    }, {} as CategoryTotal);
  }, [transactions]);

  const sortedTransactions = useMemo(() => {
    return [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions]);

  return {
    transactions: sortedTransactions,
    addTransaction,
    deleteTransaction,
    clearAllTransactions,
    importTransactions,
    totalSpent,
    splitStatus,
    getCategoryTotals,
    transactionCount: transactions.length,
    loading,
    error
  };
};
