import React from 'react';
import { Transaction, CategoryTotal, SplitStatus } from '../types/Transaction';
import { formatCurrency, formatCurrencyShort } from '../utils/currency';
import { CATEGORY_COLORS } from '../constants';

interface StatsSectionProps {
  transactions: Transaction[];
  totalSpent: number;
  splitStatus: SplitStatus;
  getCategoryTotals: (month?: string, splitOnly?: boolean) => CategoryTotal;
}


export const StatsSection: React.FC<StatsSectionProps> = ({
  transactions,
  totalSpent,
  splitStatus,
  getCategoryTotals
}) => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const categoryTotals = getCategoryTotals(currentMonth);
  const splitCategoryTotals = getCategoryTotals(currentMonth, true); // For split expenses only

  const topCategories = Object.entries(categoryTotals)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4);

  const topSplitCategories = Object.entries(splitCategoryTotals)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  return (
    <div className="stats-section">
      <div className="stat-card stat-card-primary">
        <div className="stat-label">Total Spent</div>
        <div className="stat-value">{formatCurrency(totalSpent)}</div>
        <div className="mini-categories">
          {topCategories.map(([category, amount]) => (
            <div key={category} className="mini-category">
              <div 
                className="category-dot" 
                style={{ background: CATEGORY_COLORS[category] || '#6b7280' }}
              ></div>
              <span>{category} {formatCurrencyShort(amount)}</span>
            </div>
          ))}
        </div>
      </div>
      
      <div className="stat-card stat-card-secondary">
        <div className="stat-label">Split Balance</div>
        <div className="stat-value stat-value-small">
          {formatCurrency(splitStatus.myShare)}
          <span className="split-indicator">
            {splitStatus.myShare === 0 ? 'Even split' : 'Each owes'}
          </span>
        </div>
        <div className="mini-categories">
          {topSplitCategories.map(([category, amount]) => (
            <div key={category} className="mini-category">
              <div 
                className="category-dot" 
                style={{ background: CATEGORY_COLORS[category] || '#6b7280' }}
              ></div>
              <span>{category} {formatCurrencyShort(amount / 2)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
