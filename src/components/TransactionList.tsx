import React, { useState } from 'react';
import { Transaction } from '../types/Transaction';
import { formatCurrency } from '../utils/currency';
import '../styles/TransactionList.css';

interface TransactionListProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: number) => Promise<void>;
}

export const TransactionList: React.FC<TransactionListProps> = ({ 
  transactions, 
  onDeleteTransaction 
}) => {
  const [deletingIds, setDeletingIds] = useState<Set<number>>(new Set());

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete this transaction?')) {
      try {
        setDeletingIds(prev => new Set(prev).add(id));
        await onDeleteTransaction(id);
      } catch (error) {
        alert(error instanceof Error ? error.message : 'Failed to delete transaction');
      } finally {
        setDeletingIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(id);
          return newSet;
        });
      }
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
              disabled={deletingIds.has(transaction.id)}
            >
              {deletingIds.has(transaction.id) ? '...' : '×'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
