import Papa from 'papaparse';
import { Transaction } from '../types/Transaction';

export const downloadCSV = (transactions: Transaction[], filename?: string) => {
  if (transactions.length === 0) {
    return false;
  }

  const csv = Papa.unparse(transactions);
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || `expenses_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  return true;
};

export const parseCSV = (file: File): Promise<Transaction[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: function(results) {
        try {
          const imported = results.data
            .map((row: any) => ({
              id: row.id || Date.now() + Math.random(),
              date: row.date,
              description: row.description || undefined,
              amount: parseFloat(row.amount),
              category: row.category,
              account: row.account,
              isSplit: row.isSplit === true || row.isSplit === 'true'
            }))
            .filter((t: any) => t.date && !isNaN(t.amount) && t.category && t.account) as Transaction[];
          
          resolve(imported);
        } catch (error) {
          reject(error);
        }
      },
      error: function(error) {
        reject(error);
      }
    });
  });
};
