import { useEffect, useCallback } from 'react';
import { Transaction } from '../types/Transaction';

interface UsePageProtectionProps {
  transactions: Transaction[];
  onDownloadCSV: () => void;
}

export const usePageProtection = ({ transactions, onDownloadCSV }: UsePageProtectionProps) => {
  const hasUnsavedData = transactions.length > 0;

  const handleBeforeUnload = useCallback((event: BeforeUnloadEvent) => {
    if (hasUnsavedData) {
      event.preventDefault();
      event.returnValue = 'You have unsaved expense data. Are you sure you want to leave?';
      return event.returnValue;
    }
  }, [hasUnsavedData]);

  const handleVisibilityChange = useCallback(() => {
    if (document.visibilityState === 'hidden' && hasUnsavedData) {
      // Store data in localStorage as backup (separate from main storage)
      localStorage.setItem('expense-tracker-backup', JSON.stringify(transactions));
    }
  }, [hasUnsavedData, transactions]);

  useEffect(() => {
    if (hasUnsavedData) {
      window.addEventListener('beforeunload', handleBeforeUnload);
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [hasUnsavedData, handleBeforeUnload, handleVisibilityChange]);

  const showExitWarning = useCallback((): Promise<'stay' | 'download' | 'leave'> => {
    return new Promise((resolve) => {
      if (!hasUnsavedData) {
        resolve('leave');
        return;
      }

      const modal = document.createElement('div');
      modal.className = 'exit-warning-modal';
      modal.innerHTML = `
        <div class="exit-warning-overlay">
          <div class="exit-warning-content">
            <div class="exit-warning-icon">⚠️</div>
            <h3>Unsaved Data Warning</h3>
            <p>You have ${transactions.length} unsaved transaction${transactions.length === 1 ? '' : 's'}. What would you like to do?</p>
            <div class="exit-warning-buttons">
              <button class="btn btn-primary" data-action="stay">Stay on Page</button>
              <button class="btn btn-ghost" data-action="download">Download CSV & Leave</button>
              <button class="btn btn-danger" data-action="leave">Leave Without Saving</button>
            </div>
          </div>
        </div>
      `;

      // Add styles
      const style = document.createElement('style');
      style.textContent = `
        .exit-warning-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 10000;
        }
        
        .exit-warning-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          backdrop-filter: blur(4px);
        }
        
        .exit-warning-content {
          background: var(--bg-secondary);
          border: 1px solid var(--border-primary);
          border-radius: 12px;
          padding: 32px;
          max-width: 400px;
          width: 90%;
          text-align: center;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
        }
        
        .exit-warning-icon {
          font-size: 48px;
          margin-bottom: 16px;
        }
        
        .exit-warning-content h3 {
          color: var(--text-primary);
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 12px;
        }
        
        .exit-warning-content p {
          color: var(--text-secondary);
          font-size: 14px;
          margin-bottom: 24px;
          line-height: 1.5;
        }
        
        .exit-warning-buttons {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .exit-warning-buttons .btn {
          margin: 0;
          width: 100%;
          justify-content: center;
        }
      `;

      document.head.appendChild(style);
      document.body.appendChild(modal);

      const handleClick = (event: Event) => {
        const target = event.target as HTMLElement;
        const action = target.getAttribute('data-action') as 'stay' | 'download' | 'leave';
        
        if (action) {
          document.body.removeChild(modal);
          document.head.removeChild(style);
          
          if (action === 'download') {
            onDownloadCSV();
          }
          
          resolve(action);
        }
      };

      modal.addEventListener('click', handleClick);
    });
  }, [hasUnsavedData, transactions.length, onDownloadCSV]);

  return {
    hasUnsavedData,
    showExitWarning
  };
};
