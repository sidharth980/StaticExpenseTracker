import React, { useState } from 'react';
import { Transaction, TransactionFormData } from '../types/Transaction';
import { CURRENCY_SYMBOL } from '../utils/currency';
import { CATEGORIES, ACCOUNTS } from '../constants';

interface TransactionFormProps {
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<Transaction>;
}


export const TransactionForm: React.FC<TransactionFormProps> = ({ onAddTransaction }) => {
  const [formData, setFormData] = useState<TransactionFormData>({
    date: new Date().toISOString().slice(0, 10),
    description: '',
    amount: '',
    category: '',
    account: '',
    isSplit: false
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.category || !formData.account) {
      alert('Please select both category and account');
      return;
    }

    const transaction: Omit<Transaction, 'id'> = {
      date: formData.date,
      description: formData.description.trim() || undefined,
      amount: parseFloat(formData.amount),
      category: formData.category,
      account: formData.account,
      isSplit: formData.isSplit
    };

    try {
      setSubmitting(true);
      await onAddTransaction(transaction);
      
      // Reset form
      setFormData({
        date: new Date().toISOString().slice(0, 10),
        description: '',
        amount: '',
        category: '',
        account: '',
        isSplit: false
      });
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to add transaction');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  return (
    <div className="section">
      <div className="section-title">Add Transaction</div>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="date">Date</label>
            <input
              type="date"
              id="date"
              name="date"
              className="form-input"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label className="form-label" htmlFor="description">Description</label>
            <input
              type="text"
              id="description"
              name="description"
              className="form-input"
              placeholder="What did you buy? (optional)"
              value={formData.description}
              onChange={handleChange}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label" htmlFor="amount">Amount ({CURRENCY_SYMBOL})</label>
            <input
              type="number"
              id="amount"
              name="amount"
              className="form-input"
              step="0.01"
              placeholder="0.00"
              value={formData.amount}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label className="form-label" htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              className="form-input"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select category</option>
              {CATEGORIES.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label className="form-label" htmlFor="account">Account</label>
            <select
              id="account"
              name="account"
              className="form-input"
              value={formData.account}
              onChange={handleChange}
              required
            >
              <option value="">Select account</option>
              {ACCOUNTS.map(account => (
                <option key={account} value={account}>{account}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="form-buttons" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px' }}>
          <div className="toggle-container">
            <span className="toggle-label">Split this expense</span>
            <label className="toggle-switch" htmlFor="isSplit">
              <input
                type="checkbox"
                id="isSplit"
                name="isSplit"
                checked={formData.isSplit}
                onChange={handleChange}
                className="toggle-input"
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Adding...' : '+ Add Transaction'}
          </button>
        </div>
      </form>
    </div>
  );
};
