import React, { useRef, useState } from 'react';
import { Transaction, SplitStatus } from '../types/Transaction';
import { downloadCSV, parseCSV } from '../utils/csvUtils';
import '../styles/FileOperations.css';

interface FileOperationsProps {
  transactions: Transaction[];
  onImportTransactions: (transactions: Omit<Transaction, 'id'>[]) => Promise<Transaction[]>;
  onClearAll: () => Promise<void>;
  splitStatus: SplitStatus;
  totalSpent: number;
  transactionCount: number;
}

export const FileOperations: React.FC<FileOperationsProps> = ({
  transactions,
  onImportTransactions,
  onClearAll,
  splitStatus,
  totalSpent,
  transactionCount
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [clearing, setClearing] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setImporting(true);
      const imported = await parseCSV(file);
      
      if (imported.length > 0) {
        await onImportTransactions(imported);
        alert(`Successfully imported ${imported.length} transactions!`);
      } else {
        alert('No valid transactions found in CSV file');
      }
    } catch (error) {
      console.error('Error parsing CSV:', error);
      alert(error instanceof Error ? error.message : 'Error reading CSV file. Please check the format and try again.');
    } finally {
      setImporting(false);
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownloadCSV = () => {
    if (transactions.length === 0) {
      alert('No transactions to download');
      return;
    }

    downloadCSV(transactions);
  };

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to delete all transactions? This cannot be undone.')) {
      try {
        setClearing(true);
        await onClearAll();
      } catch (error) {
        alert(error instanceof Error ? error.message : 'Failed to clear transactions');
      } finally {
        setClearing(false);
      }
    }
  };

  return (
    <div className="section">
      <div className="section-title">File Operations</div>
      <div className="file-buttons">
        <div className="file-upload">
          <input
            type="file"
            id="uploadCSV"
            accept=".csv"
            onChange={handleFileUpload}
            ref={fileInputRef}
            disabled={importing}
          />
          <label htmlFor="uploadCSV">
            {importing ? '↑ Importing...' : '↑ Upload CSV'}
          </label>
        </div>
        <button className="btn btn-ghost" onClick={handleDownloadCSV}>↓ Download CSV</button>
        <button className="btn btn-danger" onClick={handleClearAll} disabled={clearing}>
          {clearing ? '× Clearing...' : '× Clear All'}
        </button>
      </div>
    </div>
  );
};
