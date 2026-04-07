import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Globe, Clock, Timer, TerminalSquare, Hourglass, Calculator, Sparkles, LayoutDashboard, X } from 'lucide-react';
import './CommandPalette.css';

const ALL_TOOLS = [
  { name: 'Dashboard', path: '/', group: 'Navigation', icon: <LayoutDashboard size={18} /> },
  { name: 'Timezone Scheduler', path: '/timezones', group: 'Scheduling', icon: <Globe size={18} />, desc: 'Find meeting windows across global timezones' },
  { name: 'Countdown', path: '/countdown', group: 'Scheduling', icon: <Hourglass size={18} />, desc: 'Countdown timer to any date or event' },
  { name: 'Pomodoro Timer', path: '/pomodoro', group: 'Productivity', icon: <Timer size={18} />, desc: 'Configurable focus-break timer' },
  { name: 'Time Calculator', path: '/calc', group: 'Productivity', icon: <Calculator size={18} />, desc: 'Duration math, date deltas, and time progress' },
  { name: 'DevOps Toolkit', path: '/devops', group: 'Dev Tools', icon: <TerminalSquare size={18} />, desc: 'Epoch converter, cron parser, ISO formatter, timestamp precision' },
  { name: 'Extras', path: '/extras', group: 'Extras', icon: <Sparkles size={18} />, desc: 'Swatch Internet Time and Metronome' },
];

const GROUPS = ['Navigation', 'Scheduling', 'Productivity', 'Dev Tools', 'Extras'];

const CommandPalette = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const filtered = query.trim()
    ? ALL_TOOLS.filter(t =>
        t.name.toLowerCase().includes(query.toLowerCase()) ||
        (t.desc && t.desc.toLowerCase().includes(query.toLowerCase())) ||
        t.group.toLowerCase().includes(query.toLowerCase())
      )
    : ALL_TOOLS;

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  const handleSelect = (path) => {
    navigate(path);
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx(i => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      if (filtered[selectedIdx]) handleSelect(filtered[selectedIdx].path);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  // Group the filtered results for display
  const grouped = GROUPS.map(group => ({
    group,
    items: filtered.filter(t => t.group === group),
  })).filter(g => g.items.length > 0);

  // Flat list for selection tracking
  const flatList = filtered;

  return (
    <div className="palette-backdrop" onClick={onClose}>
      <div
        className="palette-panel glass-panel animate-fade-in"
        onClick={e => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="palette-search">
          <Search size={20} className="palette-search-icon" />
          <input
            ref={inputRef}
            type="text"
            className="palette-input"
            placeholder="Jump to any tool..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoComplete="off"
          />
          <div className="palette-esc" onClick={onClose}><X size={16} /></div>
        </div>

        <div className="palette-results">
          {grouped.length === 0 && (
            <div className="palette-empty text-muted">No tools match "{query}"</div>
          )}
          {grouped.map(({ group, items }) => (
            <div key={group} className="palette-group">
              <div className="palette-group-label">{group}</div>
              {items.map((tool) => {
                const flatIdx = flatList.indexOf(tool);
                return (
                  <button
                    key={tool.path}
                    className={`palette-item ${flatIdx === selectedIdx ? 'palette-item-active' : ''}`}
                    onClick={() => handleSelect(tool.path)}
                    onMouseEnter={() => setSelectedIdx(flatIdx)}
                  >
                    <span className="palette-item-icon">{tool.icon}</span>
                    <span className="palette-item-name">{tool.name}</span>
                    {tool.desc && <span className="palette-item-desc text-muted">{tool.desc}</span>}
                    <span className="palette-item-arrow">↵</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="palette-footer text-muted">
          <span><kbd>↑↓</kbd> Navigate</span>
          <span><kbd>↵</kbd> Open</span>
          <span><kbd>Esc</kbd> Close</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
