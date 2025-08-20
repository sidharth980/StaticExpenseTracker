import React, { useState, useEffect, useRef } from 'react';
import './PomodoroTimer.css';

interface PomodoroTimerProps {}

export const PomodoroTimer: React.FC<PomodoroTimerProps> = () => {
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'work' | 'shortBreak' | 'longBreak'>('work');
  const [sessions, setSessions] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const modes = {
    work: { duration: 25 * 60, label: 'Focus Time', emoji: '🍅' },
    shortBreak: { duration: 5 * 60, label: 'Short Break', emoji: '☕' },
    longBreak: { duration: 15 * 60, label: 'Long Break', emoji: '🌟' }
  };

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      // Timer finished
      setIsActive(false);
      handleTimerComplete();
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, timeLeft]);

  const handleTimerComplete = () => {
    // Play notification sound (browser notification)
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`${modes[mode].label} Complete!`, {
        body: mode === 'work' ? 'Time for a break!' : 'Ready to focus again?',
        icon: '🍅'
      });
    }

    if (mode === 'work') {
      setSessions(prev => prev + 1);
      // After 4 work sessions, take a long break
      const nextMode = (sessions + 1) % 4 === 0 ? 'longBreak' : 'shortBreak';
      setMode(nextMode);
      setTimeLeft(modes[nextMode].duration);
    } else {
      setMode('work');
      setTimeLeft(modes.work.duration);
    }
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(modes[mode].duration);
  };

  const switchMode = (newMode: 'work' | 'shortBreak' | 'longBreak') => {
    setIsActive(false);
    setMode(newMode);
    setTimeLeft(modes[newMode].duration);
  };

  const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((modes[mode].duration - timeLeft) / modes[mode].duration) * 100;

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  return (
    <div className="pomodoro-container">
      <div className="pomodoro-header">
        <div className="logo">
          <span className="logo-icon">🍅</span>
          Pomodoro Timer
        </div>
        <div className="tagline">Stay focused, stay productive</div>
      </div>

      <div className="timer-section">
        <div className="mode-selector">
          <button
            className={`mode-btn ${mode === 'work' ? 'active' : ''}`}
            onClick={() => switchMode('work')}
          >
            🍅 Focus
          </button>
          <button
            className={`mode-btn ${mode === 'shortBreak' ? 'active' : ''}`}
            onClick={() => switchMode('shortBreak')}
          >
            ☕ Short Break
          </button>
          <button
            className={`mode-btn ${mode === 'longBreak' ? 'active' : ''}`}
            onClick={() => switchMode('longBreak')}
          >
            🌟 Long Break
          </button>
        </div>

        <div className="timer-display">
          <div className="timer-circle">
            <svg className="progress-ring" width="280" height="280">
              <circle
                className="progress-ring-background"
                cx="140"
                cy="140"
                r="120"
                fill="transparent"
                stroke="var(--border-secondary)"
                strokeWidth="8"
              />
              <circle
                className="progress-ring-progress"
                cx="140"
                cy="140"
                r="120"
                fill="transparent"
                stroke={mode === 'work' ? '#ef4444' : mode === 'shortBreak' ? '#10b981' : '#8b5cf6'}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 120}`}
                strokeDashoffset={`${2 * Math.PI * 120 * (1 - progress / 100)}`}
                transform="rotate(-90 140 140)"
              />
            </svg>
            <div className="timer-content">
              <div className="current-mode">
                <span className="mode-emoji">{modes[mode].emoji}</span>
                <span className="mode-label">{modes[mode].label}</span>
              </div>
              <div className="time-display">{formatTime(timeLeft)}</div>
            </div>
          </div>
        </div>

        <div className="timer-controls">
          <button className="control-btn secondary" onClick={resetTimer}>
            <span>🔄</span>
            Reset
          </button>
          <button 
            className={`control-btn primary ${isActive ? 'pause' : 'play'}`}
            onClick={toggleTimer}
          >
            <span>{isActive ? '⏸️' : '▶️'}</span>
            {isActive ? 'Pause' : 'Start'}
          </button>
        </div>
      </div>

      <div className="stats-section">
        <div className="stat-card">
          <div className="stat-label">Sessions Completed</div>
          <div className="stat-value">{sessions}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Current Streak</div>
          <div className="stat-value">{sessions > 0 ? Math.floor(sessions / 4) + 1 : 1}</div>
        </div>
      </div>

      <div className="tips-section">
        <div className="section-title">Pomodoro Tips</div>
        <div className="tips-grid">
          <div className="tip-item">
            <div className="tip-icon">🎯</div>
            <div className="tip-content">
              <h4>Stay Focused</h4>
              <p>During work sessions, avoid distractions and focus on one task at a time.</p>
            </div>
          </div>
          <div className="tip-item">
            <div className="tip-icon">🚫</div>
            <div className="tip-content">
              <h4>No Interruptions</h4>
              <p>Let others know you're in a focus session and avoid checking messages.</p>
            </div>
          </div>
          <div className="tip-item">
            <div className="tip-icon">💪</div>
            <div className="tip-content">
              <h4>Take Real Breaks</h4>
              <p>Step away from your desk, stretch, or take a short walk during breaks.</p>
            </div>
          </div>
          <div className="tip-item">
            <div className="tip-icon">📝</div>
            <div className="tip-content">
              <h4>Plan Your Tasks</h4>
              <p>Before starting, decide what you want to accomplish in each session.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
