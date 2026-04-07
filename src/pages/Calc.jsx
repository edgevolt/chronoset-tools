import { useState, useEffect } from 'react';
import { DateTime, Duration } from 'luxon';
import { Plus, Minus, Trash2, CalendarRange, BarChart3, Clock } from 'lucide-react';
import './Calc.css';

// ─────────────────────────────────────────────
// Duration Adder/Subtractor
// ─────────────────────────────────────────────
const DurationAdder = () => {
  const [entries, setEntries] = useState([
    { id: 1, h: '1', m: '45', op: '+' },
    { id: 2, h: '0', m: '50', op: '+' },
    { id: 3, h: '2', m: '10', op: '+' },
  ]);
  const [result, setResult] = useState(null);
  const [nextId, setNextId] = useState(4);

  const addEntry = () => {
    setEntries([...entries, { id: nextId, h: '0', m: '0', op: '+' }]);
    setNextId(nextId + 1);
  };

  const removeEntry = (id) => {
    if (entries.length <= 1) return;
    setEntries(entries.filter(e => e.id !== id));
  };

  const updateEntry = (id, field, value) => {
    setEntries(entries.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const calculate = () => {
    let totalMinutes = 0;
    for (const entry of entries) {
      const h = parseInt(entry.h) || 0;
      const m = parseInt(entry.m) || 0;
      const mins = h * 60 + m;
      totalMinutes += entry.op === '+' ? mins : -mins;
    }
    const sign = totalMinutes < 0 ? '-' : '';
    const abs = Math.abs(totalMinutes);
    const rH = Math.floor(abs / 60);
    const rM = abs % 60;
    setResult({ sign, hours: rH, minutes: rM, totalMins: totalMinutes });
  };

  return (
    <section className="calc-card glass-panel">
      <div className="calc-card-header">
        <Clock className="calc-icon" size={24} />
        <h2>Duration Adder / Subtractor</h2>
      </div>
      <div className="calc-card-content">
        <div className="duration-entries">
          {entries.map((entry, idx) => (
            <div className="duration-row" key={entry.id}>
              <select
                className="input-base op-select"
                value={entry.op}
                onChange={e => updateEntry(entry.id, 'op', e.target.value)}
                disabled={idx === 0}
              >
                <option value="+">+</option>
                <option value="-">−</option>
              </select>
              <div className="dur-fields">
                <input
                  type="number" min="0" className="input-base dur-input"
                  value={entry.h}
                  onChange={e => updateEntry(entry.id, 'h', e.target.value)}
                  placeholder="0"
                />
                <span className="dur-unit">h</span>
                <input
                  type="number" min="0" max="59" className="input-base dur-input"
                  value={entry.m}
                  onChange={e => updateEntry(entry.id, 'm', e.target.value)}
                  placeholder="0"
                />
                <span className="dur-unit">m</span>
              </div>
              <button className="btn-icon remove-btn" onClick={() => removeEntry(entry.id)}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        <div className="dur-actions">
          <button className="btn btn-secondary" onClick={addEntry}>
            <Plus size={16} /> Add Row
          </button>
          <button className="btn btn-primary" onClick={calculate}>
            Calculate
          </button>
        </div>

        {result && (
          <div className="calc-result animate-fade-in">
            <span className="result-label">Total</span>
            <span className="result-value">
              {result.sign}{result.hours}h {String(result.minutes).padStart(2,'0')}m
            </span>
            <span className="result-sub text-muted">({result.totalMins} total minutes)</span>
          </div>
        )}
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────
// Date Delta
// ─────────────────────────────────────────────
const DateDelta = () => {
  const [dateA, setDateA] = useState(DateTime.now().toISODate());
  const [dateB, setDateB] = useState(DateTime.now().plus({ days: 161 }).toISODate());
  const [delta, setDelta] = useState(null);

  const calculateBusinessDays = (start, end) => {
    let count = 0;
    let current = start;
    const [s, e] = start <= end ? [start, end] : [end, start];
    let cur = s;
    while (cur <= e) {
      const dow = cur.weekday; // 1=Mon…7=Sun
      if (dow <= 5) count++;
      cur = cur.plus({ days: 1 });
    }
    return count;
  };

  const calculate = () => {
    const a = DateTime.fromISO(dateA).startOf('day');
    const b = DateTime.fromISO(dateB).startOf('day');
    if (!a.isValid || !b.isValid) return;

    const diff = b.diff(a, ['days']).days;
    const absDiff = Math.abs(diff);
    const bizDays = calculateBusinessDays(
      diff < 0 ? b : a,
      diff < 0 ? a : b
    );
    setDelta({
      days: absDiff,
      weeks: Math.floor(absDiff / 7),
      remainder: absDiff % 7,
      bizDays,
      direction: diff > 0 ? 'after' : diff < 0 ? 'before' : 'same day'
    });
  };

  return (
    <section className="calc-card glass-panel">
      <div className="calc-card-header">
        <CalendarRange className="calc-icon" size={24} />
        <h2>Date Delta</h2>
      </div>
      <div className="calc-card-content">
        <div className="delta-inputs">
          <div className="form-group">
            <label>Start Date</label>
            <input type="date" className="input-base" value={dateA} onChange={e => setDateA(e.target.value)} />
          </div>
          <div className="delta-arrow">→</div>
          <div className="form-group">
            <label>End Date</label>
            <input type="date" className="input-base" value={dateB} onChange={e => setDateB(e.target.value)} />
          </div>
        </div>

        <button className="btn btn-primary" onClick={calculate}>
          Calculate Delta
        </button>

        {delta && (
          <div className="delta-results animate-fade-in">
            <div className="delta-stat">
              <span className="delta-num">{delta.days}</span>
              <span className="delta-label text-muted">Total Days</span>
            </div>
            <div className="delta-stat">
              <span className="delta-num">{delta.weeks}<span className="delta-small">w</span> {delta.remainder}<span className="delta-small">d</span></span>
              <span className="delta-label text-muted">Weeks + Days</span>
            </div>
            <div className="delta-stat">
              <span className="delta-num">{delta.bizDays}</span>
              <span className="delta-label text-muted">Business Days</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────
// Percentage of Year/Month/Day
// ─────────────────────────────────────────────
const ProgressBars = () => {
  const [now, setNow] = useState(DateTime.now());

  useEffect(() => {
    const t = setInterval(() => setNow(DateTime.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const dayStart = now.startOf('day');
  const dayEnd   = now.endOf('day');
  const dayPct   = ((now.diff(dayStart).as('milliseconds') / dayEnd.diff(dayStart).as('milliseconds')) * 100).toFixed(3);

  const monthStart = now.startOf('month');
  const monthEnd   = now.endOf('month');
  const monthPct   = ((now.diff(monthStart).as('milliseconds') / monthEnd.diff(monthStart).as('milliseconds')) * 100).toFixed(3);

  const yearStart = now.startOf('year');
  const yearEnd   = now.endOf('year');
  const yearPct   = ((now.diff(yearStart).as('milliseconds') / yearEnd.diff(yearStart).as('milliseconds')) * 100).toFixed(3);

  const bars = [
    { label: 'Day', pct: dayPct, color: 'var(--c-accent-2)', sub: now.toFormat('hh:mm:ss a') },
    { label: 'Month', pct: monthPct, color: 'var(--c-accent-1)', sub: now.toFormat('MMMM yyyy') },
    { label: 'Year', pct: yearPct, color: 'var(--c-warn)', sub: now.toFormat('yyyy') },
  ];

  return (
    <section className="calc-card glass-panel">
      <div className="calc-card-header">
        <BarChart3 className="calc-icon" size={24} />
        <h2>Time Progress</h2>
        <span className="calc-badge text-muted">Updates live</span>
      </div>
      <div className="calc-card-content">
        <div className="progress-bars">
          {bars.map(bar => (
            <div key={bar.label} className="progress-item">
              <div className="progress-meta">
                <span className="progress-period">{bar.label}</span>
                <span className="progress-sub text-muted">{bar.sub}</span>
                <span className="progress-pct" style={{ color: bar.color }}>{bar.pct}%</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${bar.pct}%`, background: bar.color }}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="progress-note text-muted">
          ⏳ An existential reminder that time is finite - use it well.
        </p>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────
const Calc = () => {
  return (
    <div className="tool-page animate-fade-in calc-layout">
      <div className="tool-header">
        <h1 className="heading-secondary">Time Calculator</h1>
        <p className="text-muted">Practical math for time - the kind that's surprisingly tricky to do in your head.</p>
      </div>
      <DurationAdder />
      <DateDelta />
      <ProgressBars />
    </div>
  );
};

export default Calc;
