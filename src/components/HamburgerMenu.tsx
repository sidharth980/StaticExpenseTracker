import React, { useState } from 'react';
import { UserProfile } from './Auth/UserProfile';
import './HamburgerMenu.css';

interface HamburgerMenuProps {
  currentApp: string;
  onAppChange: (app: string) => void;
  theme: string;
  onThemeToggle: () => void;
  onAuthClick: () => void;
}

export const HamburgerMenu: React.FC<HamburgerMenuProps> = ({ currentApp, onAppChange, theme, onThemeToggle, onAuthClick }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleAppSelect = (app: string) => {
    onAppChange(app);
    setIsOpen(false);
  };

  const apps = [
    { id: 'expense-tracker', name: 'Expense Tracker', icon: '💰' },
    { id: 'pomodoro', name: 'Pomodoro Timer', icon: '🍅' },
  ];

  return (
    <>
      {/* Hamburger Button */}
      <button 
        className={`hamburger-btn ${isOpen ? 'open' : ''}`}
        onClick={toggleMenu}
        aria-label="Toggle menu"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      {/* Overlay */}
      {isOpen && <div className="menu-overlay" onClick={toggleMenu} />}

      {/* Sidebar Menu */}
      <nav className={`sidebar-menu ${isOpen ? 'open' : ''}`}>
        <div className="menu-content">
          <div className="app-list">
            {apps.map((app) => (
              <button
                key={app.id}
                className={`app-item ${currentApp === app.id ? 'active' : ''}`}
                onClick={() => handleAppSelect(app.id)}
              >
                <span className="app-icon">{app.icon}</span>
                <span className="app-name">{app.name}</span>
              </button>
            ))}
          </div>
          
          <div className="menu-controls">
            <div className="menu-section">
              <h3>Account</h3>
              <UserProfile onAuthClick={onAuthClick} />
            </div>
            
            <div className="menu-section">
              <h3>Appearance</h3>
              <button className="menu-control-btn" onClick={onThemeToggle}>
                <span className="control-icon">{theme === 'light' ? '🌙' : '☀️'}</span>
                <span className="control-text">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
              </button>
            </div>
          </div>
        </div>
        
        <div className="menu-footer">
          <h2>App Catalogue</h2>
          <p>Simple. Clean. Effective.</p>
        </div>
      </nav>
    </>
  );
};
