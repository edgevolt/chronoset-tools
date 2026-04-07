import { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Moon, Sun, Clock, Globe, Timer, TerminalSquare, Hourglass,
         Calculator, Sparkles, LayoutDashboard, Menu, X, ChevronDown, Search } from 'lucide-react';
import CommandPalette from './CommandPalette';
import './Layout.css';

const MODULES = [
  {
    label: 'Scheduling',
    links: [
      { name: 'Timezone Scheduler', path: '/timezones', icon: <Globe size={16} />, desc: 'Global overlap & meeting finder' },
      { name: 'Countdown', path: '/countdown', icon: <Hourglass size={16} />, desc: 'Time until any event' },
    ],
  },
  {
    label: 'Productivity',
    links: [
      { name: 'Pomodoro Timer', path: '/pomodoro', icon: <Timer size={16} />, desc: 'Configurable focus timer' },
      { name: 'Time Calculator', path: '/calc', icon: <Calculator size={16} />, desc: 'Durations, deltas & progress' },
    ],
  },
  {
    label: 'Dev Tools',
    links: [
      { name: 'DevOps Toolkit', path: '/devops', icon: <TerminalSquare size={16} />, desc: 'Epoch, cron, ISO, timestamps' },
      { name: 'Extras', path: '/extras', icon: <Sparkles size={16} />, desc: 'Swatch time & metronome' },
    ],
  },
];

const ModuleDropdown = ({ module, onClose }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handleOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div className="module-dropdown" ref={ref}>
      <button
        className={`module-trigger ${open ? 'module-trigger-open' : ''}`}
        onClick={() => setOpen(!open)}
      >
        {module.label}
        <ChevronDown size={14} className={`chevron ${open ? 'chevron-open' : ''}`} />
      </button>

      {open && (
        <div className="module-menu glass-panel animate-fade-in">
          {module.links.map(link => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) => `module-link ${isActive ? 'module-link-active' : ''}`}
              onClick={() => { setOpen(false); onClose?.(); }}
            >
              <span className="module-link-icon">{link.icon}</span>
              <span className="module-link-body">
                <span className="module-link-name">{link.name}</span>
                <span className="module-link-desc">{link.desc}</span>
              </span>
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
};

const Layout = () => {
  const [theme, setTheme] = useState(() => localStorage.getItem('chronoset_theme') || 'dark');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('chronoset_theme', theme);
  }, [theme]);

  // Global Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="app-container">
      <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />

      <nav className="navbar glass-panel">
        <div className="navbar-content">
          {/* Brand */}
          <NavLink to="/" className="navbar-brand">
            <Clock className="brand-icon" size={22} />
            <span className="brand-text">Chronoset</span>
          </NavLink>

          {/* Module dropdowns - desktop */}
          <div className="nav-modules desktop-only">
            {MODULES.map(mod => (
              <ModuleDropdown key={mod.label} module={mod} />
            ))}
          </div>

          {/* Right actions */}
          <div className="nav-actions">
            {/* Ctrl+K hint button */}
            <button
              className="palette-trigger desktop-only"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
            >
              <Search size={15} />
              <span>Jump to...</span>
              <kbd>⌘K</kbd>
            </button>

            <button className="btn-icon" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            {/* Mobile menu toggle */}
            <button className="btn-icon mobile-only" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="mobile-menu animate-fade-in">
            <NavLink
              to="/"
              className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <LayoutDashboard size={16} /> Dashboard
            </NavLink>
            {MODULES.map(mod => (
              <div key={mod.label} className="mobile-module">
                <div className="mobile-module-label">{mod.label}</div>
                {mod.links.map(link => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.icon} {link.name}
                  </NavLink>
                ))}
              </div>
            ))}
            <button className="palette-trigger-mobile" onClick={() => { setMobileOpen(false); setPaletteOpen(true); }}>
              <Search size={16} /> Quick Jump <kbd>⌘K</kbd>
            </button>
          </div>
        )}
      </nav>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
