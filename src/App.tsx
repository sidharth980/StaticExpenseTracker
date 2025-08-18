import React, { useState } from 'react';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { ExpenseChart } from './components/ExpenseChart';
import { FileOperations } from './components/FileOperations';
import { StatsSection } from './components/StatsSection';
import { AuthModal } from './components/Auth/AuthModal';
import { UserProfile } from './components/Auth/UserProfile';
import { useTransactions } from './hooks/useTransactions';
import { useTheme } from './contexts/ThemeContext';
import { useAuth } from './contexts/AuthContext';
import { usePageProtection } from './hooks/usePageProtection';
import { downloadCSV } from './utils/csvUtils';
import './styles/globals.css';

function App() {
  const { theme, toggleTheme } = useTheme();
  const { user, loading: authLoading } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  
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

  // Show loading screen while authentication is being checked
  if (authLoading) {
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
            <p>Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show login prompt if user is not authenticated
  if (!user) {
    return (
      <div className="container">
        <div className="header">
          <div className="header-content">
            <div className="logo">Expense Tracker</div>
            <div className="tagline">All Data Stored in Supabase</div>
          </div>
          <div className="header-actions">
            <UserProfile onAuthClick={() => setShowAuthModal(true)} />
            <button className="theme-toggle" onClick={toggleTheme}>
              {theme === 'light' ? '🌙' : '☀️'} {theme === 'light' ? 'Dark' : 'Light'}
            </button>
          </div>
        </div>
        
        <div className="section">
          <div className="auth-prompt">
            <div className="auth-prompt-icon">🔐</div>
            <h2>Welcome to Expense Tracker</h2>
            <p>Please sign in to access your personal expense data. All your transactions will be securely stored and only visible to you.</p>
            <button className="btn btn-primary" onClick={() => setShowAuthModal(true)}>
              Get Started
            </button>
          </div>
        </div>

        <AuthModal 
          isOpen={showAuthModal} 
          onClose={() => setShowAuthModal(false)} 
        />
      </div>
    );
  }

  // Show loading screen while transactions are being loaded
  if (loading) {
    return (
      <div className="container">
        <div className="header">
          <div className="header-content">
            <div className="logo">Expense Tracker</div>
            <div className="tagline">All Data Stored in Supabase</div>
          </div>
          <div className="header-actions">
            <UserProfile onAuthClick={() => setShowAuthModal(true)} />
            <button className="theme-toggle" onClick={toggleTheme}>
              {theme === 'light' ? '🌙' : '☀️'} {theme === 'light' ? 'Dark' : 'Light'}
            </button>
          </div>
        </div>
        <div className="section">
          <div className="loading-state">
            <div className="loading-spinner">⏳</div>
            <p>Loading your transactions...</p>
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
          <div className="header-actions">
            <UserProfile onAuthClick={() => setShowAuthModal(true)} />
            <button className="theme-toggle" onClick={toggleTheme}>
              {theme === 'light' ? '🌙' : '☀️'} {theme === 'light' ? 'Dark' : 'Light'}
            </button>
          </div>
        </div>
        <div className="section">
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <p>Error: {error}</p>
            <p>Please check your Supabase configuration or try signing out and back in.</p>
          </div>
        </div>
        
        <AuthModal 
          isOpen={showAuthModal} 
          onClose={() => setShowAuthModal(false)} 
        />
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
        <div className="header-actions">
          <UserProfile onAuthClick={() => setShowAuthModal(true)} />
          <button className="theme-toggle" onClick={toggleTheme}>
            {theme === 'light' ? '🌙' : '☀️'} {theme === 'light' ? 'Dark' : 'Light'}
          </button>
        </div>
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

      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />
    </div>
  );
}

export default App;
