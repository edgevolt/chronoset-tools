import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Settings, X, Minimize2, Maximize, Volume2, VolumeX } from 'lucide-react';
import './Pomodoro.css';

const MODES = {
  WORK: 'work',
  SHORT_BREAK: 'shortBreak',
  LONG_BREAK: 'longBreak'
};

const DEFAULT_SETTINGS = {
  [MODES.WORK]: 25,
  [MODES.SHORT_BREAK]: 5,
  [MODES.LONG_BREAK]: 15
};

const Pomodoro = () => {
  const [mode, setMode] = useState(MODES.WORK);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [timeLeft, setTimeLeft] = useState(settings[MODES.WORK] * 60);
  const [isActive, setIsActive] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [isFocused, setIsFocused] = useState(false); // active fullscreen state
  const [soundEnabled, setSoundEnabled] = useState(false);
  
  const timerRef = useRef(null);

  const playChime = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const playNote = (freq, startTime, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.2, startTime + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        osc.start(startTime);
        osc.stop(startTime + duration);
      };
      const t = ctx.currentTime;
      playNote(523.25, t, 1.5);
      playNote(659.25, t + 0.2, 2.0);
      playNote(783.99, t + 0.4, 2.5);
    } catch(e) { console.error("Audio failed", e); }
  };

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      if (soundEnabled) playChime();
    }

    return () => clearInterval(timerRef.current);
  }, [isActive, timeLeft]);

  // When mode changes or settings change (if active resets)
  useEffect(() => {
    setTimeLeft(settings[mode] * 60);
    setIsActive(false);
    setIsFocused(false);
  }, [mode, settings]);

  // Enter/exit focused overlay
  useEffect(() => {
    if (focusMode && isActive) {
      setIsFocused(true);
      document.body.setAttribute('data-focus-mode', 'true');
    } else {
      setIsFocused(false);
      document.body.removeAttribute('data-focus-mode');
    }
    return () => document.body.removeAttribute('data-focus-mode');
  }, [focusMode, isActive]);

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(settings[mode] * 60);
  };

  const handleSettingChange = (e, targetMode) => {
    let val = parseInt(e.target.value);
    if (isNaN(val) || val <= 0) val = 1;
    if (val > 120) val = 120; // max 120 mins
    
    setSettings({
      ...settings,
      [targetMode]: val
    });
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Calculate progress for circular UI
  const totalSeconds = settings[mode] * 60;
  const progress = ((totalSeconds - timeLeft) / totalSeconds) * 100;
  
  // Choose stroke color based on mode
  const getModeColor = () => {
    switch (mode) {
      case MODES.WORK: return 'var(--c-warn)';
      case MODES.SHORT_BREAK: return 'var(--c-success)';
      case MODES.LONG_BREAK: return 'var(--c-accent-1)';
      default: return 'var(--c-warn)';
    }
  };

  return (
    <div className={`tool-page animate-fade-in ${isFocused ? 'pomodoro-focused' : ''}`}>
      <div className="tool-header flex-header pomodoro-fade">
          <div>
            <h1 className="heading-secondary">Pomodoro Timer</h1>
            <p className="text-muted">Stay focused with customizable time intervals.</p>
          </div>
          <button className="btn-icon" onClick={() => setShowSettings(!showSettings)}>
            <Settings size={24} />
          </button>
      </div>

      {showSettings && (
        <div className="settings-panel glass-panel animate-fade-in pomodoro-fade">
          <div className="settings-header">
            <h3>Timer Settings (Minutes)</h3>
            <button className="btn-icon" onClick={() => setShowSettings(false)}>
              <X size={20} />
            </button>
          </div>
          <div className="settings-grid">
            <div className="setting-item">
              <label>Work</label>
              <input 
                type="number" 
                className="input-base" 
                value={settings[MODES.WORK]} 
                onChange={(e) => handleSettingChange(e, MODES.WORK)}
              />
            </div>
            <div className="setting-item">
              <label>Short Break</label>
              <input 
                type="number" 
                className="input-base" 
                value={settings[MODES.SHORT_BREAK]} 
                onChange={(e) => handleSettingChange(e, MODES.SHORT_BREAK)}
              />
            </div>
            <div className="setting-item">
              <label>Long Break</label>
              <input 
                type="number" 
                className="input-base" 
                value={settings[MODES.LONG_BREAK]} 
                onChange={(e) => handleSettingChange(e, MODES.LONG_BREAK)}
              />
            </div>
            <div className="setting-item">
              <label>Focus Mode</label>
              <div className="toggle-group">
                <button
                  className={`toggle-btn ${!focusMode ? 'toggle-btn-active' : ''}`}
                  onClick={() => setFocusMode(false)}
                >Off</button>
                <button
                  className={`toggle-btn ${focusMode ? 'toggle-btn-active' : ''}`}
                  onClick={() => setFocusMode(true)}
                >On</button>
              </div>
              <span style={{fontSize:'0.75rem', color:'var(--c-text-muted)', marginTop:'0.25rem'}}>Hides everything when timer runs</span>
            </div>
            <div className="setting-item">
              <label>Sound Notification</label>
              <div className="toggle-group">
                <button
                  className={`toggle-btn ${!soundEnabled ? 'toggle-btn-active' : ''}`}
                  onClick={() => setSoundEnabled(false)}
                >Off</button>
                <button
                  className={`toggle-btn ${soundEnabled ? 'toggle-btn-active' : ''}`}
                  onClick={() => { setSoundEnabled(true); playChime(); }}
                >On</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="pomodoro-container">
        <div className="mode-selector glass-panel pomodoro-fade">
          <button 
              className={`mode-btn ${mode === MODES.WORK ? 'active-work' : ''}`}
              onClick={() => setMode(MODES.WORK)}
            >
              Pomodoro
            </button>
            <button 
              className={`mode-btn ${mode === MODES.SHORT_BREAK ? 'active-short' : ''}`}
              onClick={() => setMode(MODES.SHORT_BREAK)}
            >
              Short Break
            </button>
            <button 
              className={`mode-btn ${mode === MODES.LONG_BREAK ? 'active-long' : ''}`}
              onClick={() => setMode(MODES.LONG_BREAK)}
            >
              Long Break
            </button>
        </div>

        <div className="timer-wrapper">
          <div className="progress-ring-container">
            <svg className="progress-ring" viewBox="0 0 100 100">
              <circle 
                className="progress-ring-track" 
                cx="50" cy="50" r="45" 
              />
              <circle 
                className="progress-ring-fill" 
                cx="50" cy="50" r="45" 
                style={{ 
                  strokeDasharray: `${2 * Math.PI * 45}`,
                  strokeDashoffset: `${2 * Math.PI * 45 * (1 - progress / 100)}`,
                  stroke: getModeColor()
                }}
              />
            </svg>
            <div className="timer-display">
              <span className="time-text">{formatTime(timeLeft)}</span>
            </div>
          </div>
        </div>

        <div className="timer-controls">
          <button className={`btn-primary p-btn ${isActive ? 'p-btn-active' : ''}`} onClick={toggleTimer} style={{ background: getModeColor() }}>
            {isActive ? <Pause size={24} /> : <Play size={24} />}
            {isActive ? 'Pause' : 'Start'}
          </button>
          <button className="btn-secondary p-btn pomodoro-fade" onClick={resetTimer}>
            <RotateCcw size={24} /> Reset
          </button>
          <button 
             className={`btn-secondary p-btn focus-toggle-btn ${focusMode ? 'text-success focused-mode-active' : ''}`} 
             onClick={() => setFocusMode(!focusMode)}
             title={focusMode ? 'Focus Mode On' : 'Focus Mode Off'}
          >
             {focusMode ? <Minimize2 size={24} /> : <Maximize size={24} />} 
             <span className="focus-btn-text">Focus</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Pomodoro;
