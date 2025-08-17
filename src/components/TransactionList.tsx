import React from 'react';
import { Transaction } from '../types/Transaction';
import { formatCurrency } from '../utils/currency';
import '../styles/TransactionList.css';

interface TransactionListProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: number) => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({ 
  transactions, 
  onDeleteTransaction 
}) => {
  const handleDelete = (id: number) => {
    if (window.confirm('Delete this transaction?')) {
      onDeleteTransaction(id);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (transactions.length === 0) {
    return (
      <div className="section">
        <div className="section-title">All Transactions</div>
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <p>No transactions yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="section-title">All Transactions</div>
      {transactions.map(transaction => (
        <div key={transaction.id} className="transaction-item">
          <div className="transaction-left">
            <div className="transaction-date">{formatDate(transaction.date)}</div>
            <div className="transaction-details">
              <div className="transaction-description">
                {transaction.description || `${transaction.category} expense`}
              </div>
              <div className="transaction-meta">
                <span className="transaction-category">{transaction.category}</span>
                <span className="transaction-account">{transaction.account}</span>
                {transaction.isSplit && <span className="split-badge">Split</span>}
              </div>
            </div>
          </div>
          <div className="transaction-right">
            <div className="transaction-amount">{formatCurrency(transaction.amount)}</div>
            <button 
              className="delete-btn" 
              onClick={() => handleDelete(transaction.id)}
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
