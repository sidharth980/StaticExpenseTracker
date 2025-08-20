import React, { useState } from 'react';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { ExpenseChart } from './components/ExpenseChart';
import { FileOperations } from './components/FileOperations';
import { StatsSection } from './components/StatsSection';
import { AuthModal } from './components/Auth/AuthModal';
import { UserProfile } from './components/Auth/UserProfile';
import { HamburgerMenu } from './components/HamburgerMenu';
import { PomodoroTimer } from './components/PomodoroTimer';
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
  const [currentApp, setCurrentApp] = useState('expense-tracker');
  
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

  const handleAppChange = (app: string) => {
    setCurrentApp(app);
  };

  const renderCurrentApp = () => {
    switch (currentApp) {
      case 'pomodoro':
        return <PomodoroTimer />;
      case 'expense-tracker':
      default:
        return (
          <>
            <div className="main-content">
              <div className="header">
                <div className="header-top">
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
            </div>
          </>
        );
    }
  };

  // Show loading screen while authentication is being checked
  if (authLoading) {
    return (
      <>
        <HamburgerMenu 
          currentApp={currentApp} 
          onAppChange={handleAppChange}
          theme={theme}
          onThemeToggle={toggleTheme}
          onAuthClick={() => setShowAuthModal(true)}
        />
        <div className="container">
          <div className="header">
            <div className="header-content">
              <div className="logo">App Catalogue</div>
              <div className="tagline">Loading...</div>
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
      </>
    );
  }

  // Show login prompt if user is not authenticated (only for expense tracker)
  if (!user && currentApp === 'expense-tracker') {
    return (
      <>
        <HamburgerMenu 
          currentApp={currentApp} 
          onAppChange={handleAppChange}
          theme={theme}
          onThemeToggle={toggleTheme}
          onAuthClick={() => setShowAuthModal(true)}
        />
        <div className="container">
          <div className="header">
            <div className="header-top">
              <div className="header-content">
                <div className="logo">Expense Tracker</div>
                <div className="tagline">All Data Stored in Supabase</div>
              </div>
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
      </>
    );
  }

  // Show loading screen while transactions are being loaded (only for expense tracker)
  if (loading && currentApp === 'expense-tracker') {
    return (
      <>
        <HamburgerMenu 
          currentApp={currentApp} 
          onAppChange={handleAppChange}
          theme={theme}
          onThemeToggle={toggleTheme}
          onAuthClick={() => setShowAuthModal(true)}
        />
        <div className="container">
          <div className="header">
            <div className="header-top">
              <div className="header-content">
                <div className="logo">Expense Tracker</div>
                <div className="tagline">All Data Stored in Supabase</div>
              </div>
            </div>
          </div>
          <div className="section">
            <div className="loading-state">
              <div className="loading-spinner">⏳</div>
              <p>Loading your transactions...</p>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error && currentApp === 'expense-tracker') {
    return (
      <>
        <HamburgerMenu 
          currentApp={currentApp} 
          onAppChange={handleAppChange}
          theme={theme}
          onThemeToggle={toggleTheme}
          onAuthClick={() => setShowAuthModal(true)}
        />
        <div className="container">
          <div className="header">
            <div className="header-top">
              <div className="header-content">
                <div className="logo">Expense Tracker</div>
                <div className="tagline">All Data Stored in Supabase</div>
              </div>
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
      </>
    );
  }

  return (
    <>
      <HamburgerMenu 
        currentApp={currentApp} 
        onAppChange={handleAppChange}
        theme={theme}
        onThemeToggle={toggleTheme}
        onAuthClick={() => setShowAuthModal(true)}
      />
      <div className="container">
        {renderCurrentApp()}
        <AuthModal 
          isOpen={showAuthModal} 
          onClose={() => setShowAuthModal(false)} 
        />
      </div>
    </>
  );
}

export default App;
