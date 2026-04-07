import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Clock, Timer, ArrowRight, MapPin, TerminalSquare, Hourglass, Calculator, Sparkles, Plus, X } from 'lucide-react';
import { DateTime } from 'luxon';
import cityTimezones from 'city-timezones';
import { useTimezones } from '../hooks/useTimezones';
import './Dashboard.css';

const ALL_TIMEZONES = Intl.supportedValuesOf('timeZone');

const Dashboard = () => {
  const { timezones, addTimezone, removeTimezone, reorderTimezone } = useTimezones();
  const [now, setNow] = useState(DateTime.now());
  const [showAddLocation, setShowAddLocation] = useState(false);
  const [locationSearch, setLocationSearch] = useState('');
  const [glanceDragIndex, setGlanceDragIndex] = useState(null);
  const [glanceDragOver, setGlanceDragOver] = useState(null);
  const [pinnedCountdown, setPinnedCountdown] = useState(null);

  const handleAddLocation = () => {
    if (!locationSearch.trim()) return;
    let tzMatch = ALL_TIMEZONES.find(t => t.toLowerCase() === locationSearch.toLowerCase());
    if (!tzMatch) {
      const cityMatches = cityTimezones.lookupViaCity(locationSearch);
      if (cityMatches && cityMatches.length > 0) tzMatch = cityMatches[0].timezone;
    }
    if (tzMatch) {
      addTimezone(tzMatch);
      setLocationSearch('');
      setShowAddLocation(false);
    } else {
      alert('Could not find a timezone for: ' + locationSearch);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      const currentNow = DateTime.now();
      setNow(currentNow);
      
      try {
        const cd = JSON.parse(localStorage.getItem('chronoset_countdown'));
        if (cd && cd.pinned && cd.dateStr) {
           const dt = DateTime.fromISO(cd.dateStr);
           if (dt.isValid) setPinnedCountdown({ name: cd.name, target: dt });
           else setPinnedCountdown(null);
        } else {
          setPinnedCountdown(null);
        }
      } catch {
        setPinnedCountdown(null);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const tools = [
    {
      title: 'Timezone Scheduler',
      description: 'Track and compare time across multiple global locations instantly.',
      path: '/timezones',
      icon: <Globe size={32} className="tool-icon" />,
      color: 'var(--c-accent-1)'
    },
    {
      title: 'Pomodoro Timer',
      description: 'Boost your productivity with a beautifully minimal, configurable focus timer.',
      path: '/pomodoro',
      icon: <Timer size={32} className="tool-icon" />,
      color: 'var(--c-warn)'
    },
    {
      title: 'DevOps Toolkit',
      description: 'Epoch converter, cron visualizer, ISO formatter, and precision timestamp decoding.',
      path: '/devops',
      icon: <TerminalSquare size={32} className="tool-icon" />,
      color: 'var(--c-success)'
    },
    {
      title: 'Countdown',
      description: 'A minimalist countdown to any date. Perfect for launches, deadlines, and events.',
      path: '/countdown',
      icon: <Hourglass size={32} className="tool-icon" />,
      color: 'var(--c-accent-2)'
    },
    {
      title: 'Time Calculator',
      description: 'Add durations, find date deltas, and track how much of the year has slipped by.',
      path: '/calc',
      icon: <Calculator size={32} className="tool-icon" />,
      color: '#a855f7'
    },
    {
      title: 'Extras',
      description: 'Swatch Internet Time and a metronome - quirky, satisfying, very Chronoset.',
      path: '/extras',
      icon: <Sparkles size={32} className="tool-icon" />,
      color: '#ec4899'
    }
  ];

  return (
    <div className="dashboard animate-fade-in">
      <header className="dashboard-header">
        <h1 className="heading-primary">Master Your Time</h1>
        <p className="heading-secondary text-muted">
          A suite of premium chronometric tools designed for modern workflows.
        </p>
      </header>

      {/* Pinned Countdown Widget */}
      {pinnedCountdown && (
        <div className="glance-section glass-panel" style={{ borderLeft: '4px solid var(--c-accent-2)' }}>
          <div className="glance-header" style={{ paddingBottom: '0.75rem' }}>
            <h3 className="glance-heading" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Hourglass size={18} color="var(--c-accent-2)" /> 
              {pinnedCountdown.name}
            </h3>
            <Link to="/countdown" className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}>
              Manage
            </Link>
          </div>
          <div style={{ padding: '0 1.5rem 1.5rem', fontFamily: 'var(--font-mono)' }}>
            {(() => {
              const diff = pinnedCountdown.target.diff(now, ['days', 'hours', 'minutes', 'seconds']);
              if (diff.as('milliseconds') <= 0) {
                return <div className="text-success" style={{ fontSize: '1.2rem' }}>✨ Event Reached!</div>;
              }
              const d = Math.floor(diff.days);
              const h = String(Math.floor(diff.hours)).padStart(2, '0');
              const m = String(Math.floor(diff.minutes)).padStart(2, '0');
              const s = String(Math.floor(diff.seconds)).padStart(2, '0');
              return (
                <div style={{ display: 'flex', gap: '1.25rem', fontSize: '1.5rem', color: 'var(--c-text-primary)' }}>
                  {d > 0 && <span style={{ display: 'flex', alignItems: 'baseline', gap: '0.2rem' }}><strong>{d}</strong><span style={{ fontSize: '0.9rem', color: 'var(--c-text-muted)' }}>d</span></span>}
                  <span style={{ display: 'flex', alignItems: 'baseline', gap: '0.2rem' }}><strong>{h}</strong><span style={{ fontSize: '0.9rem', color: 'var(--c-text-muted)' }}>h</span></span>
                  <span style={{ display: 'flex', alignItems: 'baseline', gap: '0.2rem' }}><strong>{m}</strong><span style={{ fontSize: '0.9rem', color: 'var(--c-text-muted)' }}>m</span></span>
                  <span style={{ display: 'flex', alignItems: 'baseline', gap: '0.2rem' }}><strong>{s}</strong><span style={{ fontSize: '0.9rem', color: 'var(--c-text-muted)' }}>s</span></span>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Active Timezones Glance widget */}
      <div className="glance-section glass-panel">
        <div className="glance-header">
          <h3 className="glance-heading">Active Locations</h3>
          <button
            className={`btn-icon glance-add-btn ${showAddLocation ? 'glance-add-active' : ''}`}
            onClick={() => { setShowAddLocation(s => !s); setLocationSearch(''); }}
            title={showAddLocation ? 'Cancel' : 'Add location'}
          >
            {showAddLocation ? <X size={18} /> : <Plus size={18} />}
          </button>
        </div>

        {showAddLocation && (
          <div className="glance-add-row animate-fade-in">
            <input
              type="text"
              className="input-base"
              list="glance-tz-options"
              value={locationSearch}
              onChange={e => setLocationSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddLocation()}
              placeholder="City or timezone (e.g. Tokyo, Europe/London)..."
              autoFocus
            />
            <datalist id="glance-tz-options">
              {ALL_TIMEZONES.map(tz => (
                <option key={tz} value={tz}>{tz.replace(/_/g, ' ')}</option>
              ))}
            </datalist>
            <button className="btn btn-primary" onClick={handleAddLocation}>
              <Plus size={16} /> Add
            </button>
          </div>
        )}

        <div className="glance-grid">
          {timezones.map((tz, idx) => {
            const localTime = now.setZone(tz);
            const isDragging = glanceDragIndex === idx;
            const isDragOver = glanceDragOver === idx && glanceDragIndex !== idx;
            return (
              <div
                key={tz}
                className={`glance-card ${isDragging ? 'glance-dragging' : ''} ${isDragOver ? 'glance-drag-over' : ''}`}
                draggable
                onDragStart={() => setGlanceDragIndex(idx)}
                onDragEnd={() => { setGlanceDragIndex(null); setGlanceDragOver(null); }}
                onDragOver={(e) => { e.preventDefault(); setGlanceDragOver(idx); }}
                onDrop={() => {
                  if (glanceDragIndex !== null && glanceDragIndex !== idx) reorderTimezone(glanceDragIndex, idx);
                  setGlanceDragIndex(null);
                  setGlanceDragOver(null);
                }}
              >
                <button
                  className="glance-remove"
                  onClick={() => removeTimezone(tz)}
                  title={`Remove ${tz.split('/').pop().replace(/_/g, ' ')}`}
                >
                  <X size={13} />
                </button>
                <div className="glance-location">
                  <MapPin size={14} className="glance-icon" />
                  <span>{tz.split('/').pop().replace(/_/g, ' ')}</span>
                </div>
                <div className="glance-time">{localTime.toFormat('h:mm a')}</div>
                <div className="glance-date">{localTime.toFormat('ccc, MMM dd')}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="tools-grid">
        {tools.map((tool) => (
          <Link to={tool.path} key={tool.path} className="tool-card glass-panel">
            <div className="tool-icon-wrapper" style={{ color: tool.color }}>
              {tool.icon}
            </div>
            <div className="tool-content">
              <h2 className="tool-title">{tool.title}</h2>
              <p className="tool-desc text-muted">{tool.description}</p>
            </div>
            <div className="tool-action">
              <span>Open Tool</span>
              <ArrowRight size={16} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
