import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import './Auth.css';

interface UserProfileProps {
  onAuthClick: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ onAuthClick }) => {
  const { user, signOut, loading } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (loading) {
    return (
      <div className="user-profile">
        <span className="user-email">Loading...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="user-profile">
        <button className="btn btn-outline" onClick={onAuthClick}>
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="user-profile">
      <span className="user-email">{user.email}</span>
      <div className="user-actions">
        <button className="btn btn-outline" onClick={handleSignOut}>
          Sign Out
        </button>
      </div>
    </div>
  );
};
