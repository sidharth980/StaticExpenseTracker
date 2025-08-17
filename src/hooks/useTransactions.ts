import { useState, useCallback, useMemo } from 'react';
import { Transaction, SplitStatus, CategoryTotal } from '../types/Transaction';

const STORAGE_KEY = 'expense-tracker-data';
const BACKUP_KEY = 'expense-tracker-backup';

export const useTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    // Try to load from main storage first
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsedStored = JSON.parse(stored);
        if (Array.isArray(parsedStored)) {
          return parsedStored;
        }
      } catch (error) {
        console.error('Error parsing stored data:', error);
      }
    }

    // Fallback to backup recovery (check both localStorage and sessionStorage for migration)
    const backup = localStorage.getItem(BACKUP_KEY) || sessionStorage.getItem(BACKUP_KEY);
    if (backup) {
      try {
        const parsedBackup = JSON.parse(backup);
        if (Array.isArray(parsedBackup) && parsedBackup.length > 0) {
          // Show recovery option
          const shouldRecover = window.confirm(
            `Found ${parsedBackup.length} transaction${parsedBackup.length === 1 ? '' : 's'} from a previous session. Would you like to recover them?`
          );
          if (shouldRecover) {
            localStorage.removeItem(BACKUP_KEY);
            sessionStorage.removeItem(BACKUP_KEY);
            return parsedBackup;
          }
        }
      } catch (error) {
        console.error('Error parsing backup data:', error);
      }
      localStorage.removeItem(BACKUP_KEY);
      sessionStorage.removeItem(BACKUP_KEY);
    }
    return [];
  });

  // Save to local storage whenever transactions change
  const saveToStorage = useCallback((transactionList: Transaction[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactionList));
    } catch (error) {
      console.error('Error saving to local storage:', error);
    }
  }, []);

  const addTransaction = useCallback((transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now() + Math.random(), // Simple ID generation
    };
    setTransactions(prev => {
      const updated = [...prev, newTransaction];
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const deleteTransaction = useCallback((id: number) => {
    setTransactions(prev => {
      const updated = prev.filter(t => t.id !== id);
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const clearAllTransactions = useCallback(() => {
    setTransactions([]);
    saveToStorage([]);
    // Also clear backup from both storages
    localStorage.removeItem(BACKUP_KEY);
    sessionStorage.removeItem(BACKUP_KEY);
  }, [saveToStorage]);

  const importTransactions = useCallback((newTransactions: Transaction[]) => {
    setTransactions(prev => {
      const updated = [...prev, ...newTransactions];
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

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
    transactionCount: transactions.length
  };
};
