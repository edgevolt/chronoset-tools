import { useState, useEffect } from 'react';
import { DateTime } from 'luxon';
import { Hourglass, CalendarPlus, X, Pin } from 'lucide-react';
import './Countdown.css';

const CD_KEY = 'chronoset_countdown';

const Countdown = () => {
  // Initialise from localStorage if a saved countdown exists
  const [targetDateStr, setTargetDateStr] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CD_KEY))?.dateStr || ''; } catch { return ''; }
  });
  const [eventName, setEventName] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CD_KEY))?.name || 'My Countdown'; } catch { return 'My Countdown'; }
  });
  const [pinned, setPinned] = useState(() => {
    try { return !!JSON.parse(localStorage.getItem(CD_KEY))?.pinned; } catch { return false; }
  });

  // If there's a saved future date, start counting immediately
  const savedDt = targetDateStr ? DateTime.fromISO(targetDateStr) : null;
  const [targetDate, setTargetDate] = useState(() =>
    savedDt && savedDt.isValid && savedDt > DateTime.now() ? savedDt : null
  );
  const [timeLeft, setTimeLeft] = useState(null);
  const [isConfiguring, setIsConfiguring] = useState(() => !(savedDt && savedDt.isValid && savedDt > DateTime.now()));

  // Persist whenever name, date or pinned changes
  useEffect(() => {
    if (targetDateStr || eventName !== 'My Countdown' || pinned) {
      localStorage.setItem(CD_KEY, JSON.stringify({ name: eventName, dateStr: targetDateStr, pinned }));
    }
  }, [eventName, targetDateStr, pinned]);

  useEffect(() => {
    if (!targetDate) return;

    const calculateTimeLeft = () => {
      const now = DateTime.now();
      const diff = targetDate.diff(now, ['days', 'hours', 'minutes', 'seconds']);
      if (diff.as('milliseconds') <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, completed: true });
      } else {
        setTimeLeft({
          days: Math.floor(diff.days),
          hours: Math.floor(diff.hours),
          minutes: Math.floor(diff.minutes),
          seconds: Math.floor(diff.seconds),
          completed: false
        });
      }
    };

    calculateTimeLeft(); // initial calc
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const handleStart = () => {
    if (!targetDateStr) return;
    const dt = DateTime.fromISO(targetDateStr);
    if (dt.isValid) {
      setTargetDate(dt);
      setIsConfiguring(false);
    } else {
      alert("Invalid date selected.");
    }
  };

  const handleReset = () => {
    setIsConfiguring(true);
    setTargetDate(null);
    setTimeLeft(null);
    setTargetDateStr('');
    setEventName('My Countdown');
    localStorage.removeItem(CD_KEY);
  };

  // Helper to format numbers 00
  const formatNum = (num) => String(num).padStart(2, '0');

  return (
    <div className="tool-page animate-fade-in countdown-layout">
      {isConfiguring ? (
        <div className="countdown-setup glass-panel">
          <div className="setup-header">
            <CalendarPlus size={32} className="setup-icon" />
            <h2>Create Countdown</h2>
          </div>
          <div className="setup-form">
            <div className="form-group">
              <label>Event Name</label>
              <input 
                type="text" 
                className="input-base" 
                value={eventName} 
                onChange={e => setEventName(e.target.value)} 
                placeholder="E.g., Launch Day, Wedding..."
              />
            </div>
            <div className="form-group">
              <label>Target Date & Time</label>
              <input 
                type="datetime-local" 
                className="input-base" 
                value={targetDateStr} 
                onChange={e => setTargetDateStr(e.target.value)} 
              />
            </div>
            <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
              <input 
                type="checkbox" 
                id="pinCD"
                checked={pinned} 
                onChange={e => setPinned(e.target.checked)} 
                style={{ width: '1.2rem', height: '1.2rem', accentColor: 'var(--c-accent-2)' }}
              />
              <label htmlFor="pinCD" style={{ margin: 0, cursor: 'pointer', color: 'var(--c-text-primary)' }}>Pin to Dashboard</label>
            </div>
            <button className="btn btn-primary setup-btn" onClick={handleStart} style={{ marginTop: '1rem' }}>
              <Hourglass size={18} /> Start Countdown
            </button>
          </div>
        </div>
      ) : (
        <div className="countdown-display glass-panel animate-fade-in" style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.5rem' }}>
            <button 
              className={`btn-icon ${pinned ? '' : 'text-muted'}`} 
              onClick={() => setPinned(!pinned)} 
              title={pinned ? 'Unpin from Dashboard' : 'Pin to Dashboard'}
              style={{ color: pinned ? 'var(--c-accent-2)' : undefined }}
            >
              <Pin size={20} />
            </button>
            <button className="btn-icon reset-btn" onClick={handleReset} title="Reset">
              <X size={24} />
            </button>
          </div>
          <div className="cd-header">
            <h1 className="cd-title">{eventName}</h1>
            <p className="cd-target text-muted">{targetDate.toFormat('FFFF')}</p>
          </div>

          <div className="cd-timer">
            {timeLeft && timeLeft.completed ? (
              <div className="cd-completed">
                <span className="sparkles">✨</span>
                <h2>Event Reached!</h2>
              </div>
            ) : timeLeft ? (
              <div className="cd-units">
                <div className="cd-unit">
                  <span className="cd-value">{formatNum(timeLeft.days)}</span>
                  <span className="cd-label">Days</span>
                </div>
                <div className="cd-separator">:</div>
                <div className="cd-unit">
                  <span className="cd-value">{formatNum(timeLeft.hours)}</span>
                  <span className="cd-label">Hours</span>
                </div>
                <div className="cd-separator">:</div>
                <div className="cd-unit">
                  <span className="cd-value">{formatNum(timeLeft.minutes)}</span>
                  <span className="cd-label">Mins</span>
                </div>
                <div className="cd-separator">:</div>
                <div className="cd-unit">
                  <span className="cd-value">{formatNum(timeLeft.seconds)}</span>
                  <span className="cd-label">Secs</span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};

export default Countdown;
