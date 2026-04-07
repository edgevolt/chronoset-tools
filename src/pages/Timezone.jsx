import { useState, useMemo, useRef } from 'react';
import { DateTime } from 'luxon';
import { Plus, Trash2, MapPin, CalendarClock, Settings, Sparkles, AlertTriangle, ChevronLeft, ChevronRight, CalendarDays, GripVertical } from 'lucide-react';
import cityTimezones from 'city-timezones';
import Holidays from 'date-holidays';
import { useTimezones } from '../hooks/useTimezones';
import './Timezone.css';

const ALL_TIMEZONES = Intl.supportedValuesOf('timeZone');
const hd = new Holidays();

const Timezone = () => {
  const { timezones, addTimezone, removeTimezone, reorderTimezone } = useTimezones();
  
  const [tzSearch, setTzSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [hoveredCol, setHoveredCol] = useState(null);

  const filteredOptions = useMemo(() => {
    if (!tzSearch.trim()) return [];
    const lower = tzSearch.toLowerCase();
    return ALL_TIMEZONES.filter(tz => tz.toLowerCase().includes(lower)).slice(0, 6);
  }, [tzSearch]);
  const [lockedCol, setLockedCol] = useState(null);

  // Drag-to-reorder state
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const [showSettings, setShowSettings] = useState(false);
  const [bizStart, setBizStart] = useState(9); 
  const [bizEnd, setBizEnd] = useState(17);
  // Business days: 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat, 7=Sun (Luxon weekday)
  const [bizDays, setBizDays] = useState([1, 2, 3, 4, 5]);
  const [use12h, setUse12h] = useState(() => localStorage.getItem('chronoset_12h') === 'true');
  const [meetingDuration, setMeetingDuration] = useState(2);

  const toggleBizDay = (day) => {
    setBizDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const toggle12h = (val) => {
    setUse12h(val);
    localStorage.setItem('chronoset_12h', val);
  };

  // Format a 0-23 hour into either 24h or 12h display label
  const formatHour = (h) => {
    if (!use12h) return h;
    if (h === 0) return '12a';
    if (h === 12) return '12p';
    return h < 12 ? `${h}a` : `${h - 12}p`;
  };
  
  const [showHolidays, setShowHolidays] = useState(false);
  const [calculatedWindow, setCalculatedWindow] = useState(null);

  // Date navigation - default to today
  const [selectedDate, setSelectedDate] = useState(DateTime.now().toISODate());

  const isToday = selectedDate === DateTime.now().toISODate();
  const stepDate = (days) => {
    setSelectedDate(prev => DateTime.fromISO(prev).plus({ days }).toISODate());
    setLockedCol(null);
    setCalculatedWindow(null);
  };
  const goToday = () => {
    setSelectedDate(DateTime.now().toISODate());
    setLockedCol(null);
    setCalculatedWindow(null);
  };

  const getHourCategorization = (hour, weekday) => {
    const start = parseInt(bizStart);
    const end = parseInt(bizEnd);
    // If day is not a business day, treat as sleeping
    if (weekday !== undefined && !bizDays.includes(weekday)) return 'status-sleeping';
    if (hour >= start && hour <= end) return 'status-optimal'; 
    const awakeStart = start >= 2 ? start - 2 : 0;
    const awakeEnd = end <= 19 ? end + 4 : 23;
    if ((hour >= awakeStart && hour < start) || (hour > end && hour <= awakeEnd)) return 'status-awake';
    return 'status-sleeping'; 
  };

  const getHourPoints = (hour, weekday) => {
    const status = getHourCategorization(hour, weekday);
    if (status === 'status-optimal') return 2;
    if (status === 'status-awake') return 1;
    return -100;
  };

  const baseDate = DateTime.fromISO(selectedDate).setZone(timezones[0] || 'UTC').startOf('day');
  const hoursSequence = Array.from({ length: 24 }, (_, i) => i);

  // Map to hold holiday data - keyed by tz → ISO date string of holiday
  const holidaysMemo = useMemo(() => {
    if (!showHolidays) return {};
    const tzHolidays = {};
    timezones.forEach(tz => {
      const cityData = cityTimezones.cityMapping.find(c => c.timezone === tz);
      const iso2 = cityData ? cityData.iso2 : null;
      if (iso2) {
        hd.init(iso2);
        // Check both the selected date AND the next day in this tz
        // (since the grid can show hours into the next calendar day)
        const tzBase = baseDate.setZone(tz);
        const datesToCheck = [tzBase, tzBase.plus({ days: 1 })];
        tzHolidays[tz] = {};
        datesToCheck.forEach(dt => {
          const res = hd.isHoliday(dt.toJSDate());
          if (res) tzHolidays[tz][dt.toISODate()] = res[0].name;
        });
      } else {
        tzHolidays[tz] = {};
      }
    });
    return tzHolidays;
  }, [timezones, showHolidays, baseDate]);

  const findMeetingWindow = () => {
    let bestScore = -Infinity;
    let bestStartIdx = null;

    for (let i = 0; i <= 24 - meetingDuration; i++) {
      let windowScore = 0;
      let valid = true;

      for (const tz of timezones) {
        for (let j = 0; j < meetingDuration; j++) {
          const h = baseDate.plus({ hours: i + j }).setZone(tz);
          const score = getHourPoints(h.hour, h.weekday);
          if (score < 0) {
            valid = false;
            break;
          }
          windowScore += score;
        }
        if (!valid) break;
      }

      if (valid && windowScore > bestScore) {
        bestScore = windowScore;
        bestStartIdx = i;
      }
    }

    if (bestStartIdx !== null) {
      setCalculatedWindow([bestStartIdx, bestStartIdx + meetingDuration - 1]);
      setLockedCol(bestStartIdx);
    } else {
      alert(`No contiguous ${meetingDuration}-hour window found where everyone is awake.`);
      setCalculatedWindow(null);
    }
  };

  const handleAddSubmit = () => {
    if (!tzSearch.trim()) return;
    let tzMatch = ALL_TIMEZONES.find(t => t.toLowerCase() === tzSearch.toLowerCase());
    if (!tzMatch) {
      const cityMatches = cityTimezones.lookupViaCity(tzSearch);
      if (cityMatches && cityMatches.length > 0) {
        tzMatch = cityMatches[0].timezone;
      }
    }
    if (tzMatch) {
      addTimezone(tzMatch);
      setTzSearch('');
    } else {
      alert("Could not find a valid timezone for: " + tzSearch);
    }
  };

  const activeCol = lockedCol !== null ? lockedCol : hoveredCol;
  
  // Is this specific hour block in the calculated window?
  const isInMeetingWindow = (hourIndex) => {
    return calculatedWindow && (hourIndex >= calculatedWindow[0] && hourIndex <= calculatedWindow[1]);
  };

  return (
    <div className="tool-page animate-fade-in scheduler-layout">
      <div className="tool-header flex-header">
        <div>
          <h1 className="heading-secondary">Global Overlap Scheduler</h1>
          <p className="text-muted">Find optimal meeting times globally. Track holidays and calculate best alignment windows.</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={findMeetingWindow} title={`Auto-Find Best ${meetingDuration}hr Meeting`}>
            <Sparkles size={18} /> Find Window
          </button>
          <button className={`btn ${showHolidays ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setShowHolidays(!showHolidays)} title="Toggle Holidays">
            <AlertTriangle size={18} /> Holidays
          </button>
          <button className="btn-icon" onClick={() => setShowSettings(!showSettings)} title="Scheduler Settings">
            <Settings size={24} />
          </button>
        </div>
      </div>

      {/* Date Navigation Bar */}
      <div className="date-nav glass-panel">
        <button className="btn-icon date-step" onClick={() => stepDate(-1)} title="Previous day">
          <ChevronLeft size={20} />
        </button>
        <div className="date-nav-center">
          <CalendarDays size={18} className="date-nav-icon" />
          <input
            type="date"
            className="date-input"
            value={selectedDate}
            onChange={e => { setSelectedDate(e.target.value); setLockedCol(null); setCalculatedWindow(null); }}
          />
        </div>
        <button className="btn-icon date-step" onClick={() => stepDate(1)} title="Next day">
          <ChevronRight size={20} />
        </button>
        {!isToday && (
          <button className="btn btn-secondary today-btn" onClick={goToday}>Today</button>
        )}
      </div>

      {showSettings && (
        <div className="settings-panel glass-panel animate-fade-in" style={{ marginBottom: '0' }}>
          <div className="settings-header">
            <h3>Schedule Settings</h3>
          </div>
          <div className="settings-grid">
            <div className="setting-item">
              <label>Business Hours Start</label>
              <select className="input-base" value={bizStart} onChange={(e) => setBizStart(e.target.value)}>
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={`s-${i}`} value={i}>{i === 0 ? 'Midnight' : (i < 12 ? `${i} AM` : (i === 12 ? 'Noon' : `${i-12} PM`))}</option>
                ))}
              </select>
            </div>
            <div className="setting-item">
              <label>Business Hours End</label>
              <select className="input-base" value={bizEnd} onChange={(e) => setBizEnd(e.target.value)}>
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={`e-${i}`} value={i}>{i === 0 ? 'Midnight' : (i < 12 ? `${i} AM` : (i === 12 ? 'Noon' : `${i-12} PM`))}</option>
                ))}
              </select>
            </div>
            <div className="setting-item">
              <label>Business Days</label>
              <div className="day-picker">
                {[{d:1,l:'M'},{d:2,l:'T'},{d:3,l:'W'},{d:4,l:'T'},{d:5,l:'F'},{d:6,l:'S'},{d:7,l:'S'}].map(({d, l}, i) => (
                  <button
                    key={d}
                    className={`day-btn ${bizDays.includes(d) ? 'day-btn-active' : ''}`}
                    onClick={() => toggleBizDay(d)}
                    title={['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i]}
                  >{l}</button>
                ))}
              </div>
            </div>
            <div className="setting-item">
              <label>Time Format</label>
              <div className="toggle-group">
                <button
                  className={`toggle-btn ${!use12h ? 'toggle-btn-active' : ''}`}
                  onClick={() => toggle12h(false)}
                >24h</button>
                <button
                  className={`toggle-btn ${use12h ? 'toggle-btn-active' : ''}`}
                  onClick={() => toggle12h(true)}
                >12h AM/PM</button>
              </div>
            </div>
            <div className="setting-item">
              <label>Duration</label>
              <div className="toggle-group">
                {[1, 2, 3].map(h => (
                  <button
                    key={h}
                    className={`toggle-btn ${meetingDuration === h ? 'toggle-btn-active' : ''}`}
                    onClick={() => { setMeetingDuration(h); setCalculatedWindow(null); }}
                  >{h}hr</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="control-panel glass-panel">
        <div className="input-group search-group">
          <div style={{ display: 'flex', flex: 1, position: 'relative' }}>
            <input 
              type="text"
              className="input-base"
              style={{ width: '100%' }}
              value={tzSearch}
              onChange={(e) => { setTzSearch(e.target.value); setShowDropdown(true); }}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => setShowDropdown(false)}
              placeholder="City or timezone (e.g. Tokyo, Europe/London)..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setShowDropdown(false);
                  handleAddSubmit();
                }
              }}
            />
            {showDropdown && filteredOptions.length > 0 && (
              <ul className="tz-autocomplete">
                {filteredOptions.map(tz => (
                  <li 
                    key={tz} 
                    onMouseDown={(e) => {
                      e.preventDefault();
                      addTimezone(tz);
                      setTzSearch('');
                      setShowDropdown(false);
                    }}
                  >
                    {tz.replace(/_/g, ' ')}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button className="btn btn-primary" onClick={handleAddSubmit}>
            <Plus size={18} /> Add
          </button>
        </div>
        
        <div className="legend">
          <span className="legend-item"><span className="legend-dot status-optimal"></span> Business</span>
          <span className="legend-item"><span className="legend-dot status-awake"></span> Morning/Evening</span>
          <span className="legend-item"><span className="legend-dot status-sleeping"></span> Sleeping</span>
          <span className="legend-item"><span className="legend-dot" style={{background:'#a855f7', borderRadius:'2px'}}></span> Day change</span>
        </div>
      </div>

      <div className="scheduler-board glass-panel">
        <div className="scheduler-timeline" onMouseLeave={() => setHoveredCol(null)}>
          {/* Header Row */}
          <div className="timeline-row header-row">
            <div className="row-label">
              <span className="row-title text-muted">Local Time</span>
            </div>
            <div className="row-blocks">
              {hoursSequence.map((hour) => {
                const isSelected = activeCol === hour;
                const isWindow = isInMeetingWindow(hour);
                return (
                  <div 
                    key={hour} 
                    className={`hour-header-block ${isSelected ? 'selected-col' : ''} ${isWindow ? 'window-col' : ''}`}
                    onMouseEnter={() => setHoveredCol(hour)}
                    onClick={() => setLockedCol(lockedCol === hour ? null : hour)}
                  >
                    {use12h
                      ? (hour === 0 || hour === 12 ? (hour === 0 ? '12a' : '12p') : (hour > 12 ? `${hour-12}p` : `${hour}a`))
                      : hour}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Timezone Rows */}
          {timezones.map((tz, idx) => {
            const holiday = holidaysMemo[tz];
            // The reference day ordinal for this timezone (day number in LOCAL tz)
            const tzBaseDay = baseDate.setZone(tz).ordinal;
            const tzBaseDate = baseDate.setZone(tz).toFormat('MMM dd');

            const isDragging = dragIndex === idx;
            const isDragOver = dragOverIndex === idx && dragIndex !== idx;

            return (
              <div
                key={tz}
                className={`timeline-row ${ isDragging ? 'row-dragging' : ''} ${isDragOver ? 'row-drag-over' : ''}`}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragEnd={() => { setDragIndex(null); setDragOverIndex(null); }}
                onDragOver={(e) => { e.preventDefault(); setDragOverIndex(idx); }}
                onDrop={() => {
                  if (dragIndex !== null && dragIndex !== idx) reorderTimezone(dragIndex, idx);
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
              >
                <div className="row-label">
                  <div className="tz-info">
                    <GripVertical size={15} className="drag-handle" />
                    <MapPin size={16} className="tz-icon-small" />
                    <div className="tz-label-stack">
                      <span className="row-title">{tz.split('/').pop().replace(/_/g, ' ')}</span>
                      <span className="row-date text-muted">{tzBaseDate}</span>
                    </div>
                  </div>
                  <button className="btn-icon row-remove" onClick={() => removeTimezone(tz)}>
                    <Trash2 size={14} />
                  </button>
                </div>
                
                <div className="row-blocks">
                  {hoursSequence.map((hourIndex) => {
                    const absoluteTime = baseDate.plus({ hours: hourIndex });
                    const localized = absoluteTime.setZone(tz);
                    const localHour = localized.hour;
                    const localDateISO = localized.toISODate();
                    
                    // Per-block holiday: only flag blocks whose localized date matches a holiday
                    const blockHoliday = holidaysMemo[tz]?.[localDateISO] || null;

                    // Detect day crossover in this tz
                    const prevLocalized = hourIndex > 0
                      ? baseDate.plus({ hours: hourIndex - 1 }).setZone(tz)
                      : null;
                    const isDayCrossover = prevLocalized && (localized.ordinal !== prevLocalized.ordinal);

                    const isStartOfDay = isDayCrossover || hourIndex === 0;

                    const statusClass = getHourCategorization(localHour, localized.weekday);
                    const isSelected = activeCol === hourIndex;
                    const isWindow = isInMeetingWindow(hourIndex);

                    let badgeContent = null;
                    if (isStartOfDay && (isDayCrossover || blockHoliday)) {
                      if (isDayCrossover && blockHoliday) badgeContent = `${localized.toFormat('MMM d')} • ${blockHoliday}`;
                      else if (isDayCrossover) badgeContent = localized.toFormat('MMM d');
                      else if (blockHoliday) badgeContent = blockHoliday;
                    }

                    return (
                      <div 
                        key={hourIndex} 
                        className={`hour-block ${statusClass} ${isSelected ? 'selected-block' : ''} ${isWindow ? 'window-block' : ''} ${isDayCrossover ? 'day-crossover' : ''} ${blockHoliday ? 'holiday-block' : ''}`}
                        onMouseEnter={() => setHoveredCol(hourIndex)}
                        onClick={() => setLockedCol(lockedCol === hourIndex ? null : hourIndex)}
                        title={`${localized.toFormat(use12h ? 'h:mm a' : 'HH:mm')} - ${localized.toFormat('ccc, MMM dd')} (${tz})${blockHoliday ? ` 🎉 ${blockHoliday}` : ''}`}
                      >
                        {badgeContent && (
                          <span className="day-badge" style={blockHoliday ? { background: 'var(--c-danger)' } : {}}>
                            {badgeContent}
                          </span>
                        )}
                        {/* Always show the hour; badge will overlay it without breaking grid */}
                        <span style={{ opacity: badgeContent ? 0.2 : 1 }}>{formatHour(localHour)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Selected Details Panel */}
      {activeCol !== null && (
        <div className="selected-details glass-panel animate-fade-in">
          <div className="details-header">
            <CalendarClock size={20} className="details-icon" />
            <span className="details-title">
              {calculatedWindow ? 'Optimal Window - ' : ''}
              {DateTime.fromISO(selectedDate).toFormat('ccc, MMM dd, yyyy')}
            </span>
            <button className="btn-icon" onClick={() => {setLockedCol(null); setCalculatedWindow(null);}} style={{ marginLeft: 'auto' }} title="Clear Lock">
              ✕
            </button>
          </div>
          <div className="details-grid">
            {timezones.map((tz) => {
              const localized = baseDate.plus({ hours: activeCol }).setZone(tz);
              const holiday = holidaysMemo[tz];
              return (
                <div key={tz} className={`detail-item ${holiday ? 'text-danger' : ''}`}>
                  <span className="detail-tz text-muted">{tz.split('/').pop().replace(/_/g, ' ')} {holiday && '⚠️'}</span>
                  <span className="detail-time">{localized.toFormat('h:mm a')}</span>
                  <span className="detail-day">{localized.toFormat('ccc, MMM dd')}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Timezone;
