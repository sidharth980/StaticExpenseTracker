import React from 'react';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { ExpenseChart } from './components/ExpenseChart';
import { FileOperations } from './components/FileOperations';
import { StatsSection } from './components/StatsSection';
import { useTransactions } from './hooks/useTransactions';
import { useTheme } from './contexts/ThemeContext';
import { usePageProtection } from './hooks/usePageProtection';
import { downloadCSV } from './utils/csvUtils';
import './styles/globals.css';

function App() {
  const { theme, toggleTheme } = useTheme();
  const {
    transactions,
    addTransaction,
    deleteTransaction,
    clearAllTransactions,
    importTransactions,
    totalSpent,
    splitStatus,
    getCategoryTotals,
    transactionCount,
    loading,
    error
  } = useTransactions();

  const handleDownloadCSV = () => {
    downloadCSV(transactions);
  };

  const { hasUnsavedData } = usePageProtection({
    transactions,
    onDownloadCSV: handleDownloadCSV
  });

  if (loading) {
    return (
      <div className="container">
        <div className="header">
          <div className="header-content">
            <div className="logo">Expense Tracker</div>
            <div className="tagline">All Data Stored in Supabase</div>
          </div>
          <button className="theme-toggle" onClick={toggleTheme}>
            {theme === 'light' ? '🌙' : '☀️'} {theme === 'light' ? 'Dark' : 'Light'}
          </button>
        </div>
        <div className="section">
          <div className="loading-state">
            <div className="loading-spinner">⏳</div>
            <p>Loading transactions...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="header">
          <div className="header-content">
            <div className="logo">Expense Tracker</div>
            <div className="tagline">All Data Stored in Supabase</div>
          </div>
          <button className="theme-toggle" onClick={toggleTheme}>
            {theme === 'light' ? '🌙' : '☀️'} {theme === 'light' ? 'Dark' : 'Light'}
          </button>
        </div>
        <div className="section">
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <p>Error: {error}</p>
            <p>Please check your Supabase configuration.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <div className="header-content">
          <div className="logo">
            Expense Tracker
            {hasUnsavedData && (
              <span className="unsaved-indicator" title="You have unsaved data">
                ●
              </span>
            )}
          </div>
          <div className="tagline">All Data Stored in Supabase</div>
        </div>
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === 'light' ? '🌙' : '☀️'} {theme === 'light' ? 'Dark' : 'Light'}
        </button>
      </div>

      <StatsSection
        transactions={transactions}
        totalSpent={totalSpent}
        splitStatus={splitStatus}
        getCategoryTotals={getCategoryTotals}
      />

      <ExpenseChart getCategoryTotals={getCategoryTotals} />

      <FileOperations
        transactions={transactions}
        onImportTransactions={importTransactions}
        onClearAll={clearAllTransactions}
        splitStatus={splitStatus}
        totalSpent={totalSpent}
        transactionCount={transactionCount}
      />

      <TransactionForm onAddTransaction={addTransaction} />

      <TransactionList
        transactions={transactions}
        onDeleteTransaction={deleteTransaction}
      />
    </div>
  );
}

export default App;
