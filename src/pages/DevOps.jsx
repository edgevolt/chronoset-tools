import { useState, useEffect } from 'react';
import { DateTime } from 'luxon';
import cronstrue from 'cronstrue';
import { CronExpressionParser } from 'cron-parser';
import { TerminalSquare, FileDigit, CalendarCheck2, ArrowDownUp, Copy, Check, Clock } from 'lucide-react';
import './DevOps.css';
import './Epoch.css';

const DevOps = () => {
  // Epoch Converter State
  const [epoch, setEpoch] = useState(() => Math.floor(Date.now() / 1000).toString());
  const [humanDate, setHumanDate] = useState(() =>
    DateTime.now().startOf('second').toISO({ includeOffset: false })
  );
  const [copied, setCopied] = useState(null);

  const handleEpochChange = (e) => {
    const val = e.target.value;
    setEpoch(val);
    if (!val || isNaN(Number(val))) return;
    const dt = DateTime.fromSeconds(Number(val));
    if (dt.isValid) setHumanDate(dt.toISO({ includeOffset: false }));
  };

  const handleHumanChange = (e) => {
    const val = e.target.value;
    setHumanDate(val);
    const dt = DateTime.fromISO(val);
    if (dt.isValid) setEpoch(Math.floor(dt.toSeconds()).toString());
  };

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const setCurrentTime = () => {
    const now = DateTime.now().startOf('second');
    setEpoch(Math.floor(now.toSeconds()).toString());
    setHumanDate(now.toISO({ includeOffset: false }));
  };

  // Cron State
  const [cronInput, setCronInput] = useState('*/5 * * * *');
  const [cronEnglish, setCronEnglish] = useState('');
  const [cronNextRuns, setCronNextRuns] = useState([]);
  
  // ISO Formatter State
  const [isoInput, setIsoInput] = useState(DateTime.now().toISO());
  const [parsedDates, setParsedDates] = useState(null);

  // Timestamp Precision State
  const [tsInput, setTsInput] = useState(Math.floor(Date.now() / 1000).toString());
  const [tsBase, setTsBase] = useState('seconds');
  const [tsConversions, setTsConversions] = useState(null);

  // Re-calculate Cron
  useEffect(() => {
    try {
      const english = cronstrue.toString(cronInput);
      setCronEnglish(english);
      
      const interval = CronExpressionParser.parse(cronInput);
      const runs = [];
      for (let i = 0; i < 5; i++) {
        runs.push(DateTime.fromJSDate(interval.next().toDate()).toFormat('ccc, MMM dd, yyyy - h:mm:ss a'));
      }
      setCronNextRuns(runs);
    } catch (err) {
      setCronEnglish('Invalid cron expression.');
      setCronNextRuns([]);
    }
  }, [cronInput]);

  // Re-calculate ISO
  useEffect(() => {
    if (!isoInput.trim()) {
      setParsedDates(null);
      return;
    }
    try {
      // Allow native JS Date to parse "messy" strings first, then port to luxon
      let dt = DateTime.fromISO(isoInput);
      if (!dt.isValid) {
        dt = DateTime.fromJSDate(new Date(isoInput));
      }
      
      if (dt.isValid) {
        setParsedDates({
          utc: dt.toUTC().toFormat('yyyy-MM-dd HH:mm:ss \'UTC\''),
          local: dt.toLocal().toFormat('yyyy-MM-dd HH:mm:ss ZZZZ'),
          rfc3339: dt.toISO(),
          ms: dt.toMillis().toString()
        });
      } else {
        setParsedDates(null);
      }
    } catch {
      setParsedDates(null);
    }
  }, [isoInput]);

  // Re-calculate Timestamps
  useEffect(() => {
    let num = Number(tsInput);
    if (!tsInput.trim() || isNaN(num)) {
      setTsConversions(null);
      return;
    }

    let asSeconds = 0;
    if (tsBase === 'seconds') asSeconds = num;
    else if (tsBase === 'milliseconds') asSeconds = num / 1000;
    else if (tsBase === 'nanoseconds') asSeconds = num / 1000000000;

    let dt = DateTime.fromSeconds(asSeconds);
    
    setTsConversions({
      dateStr: dt.isValid ? dt.toFormat('MMM dd, yyyy - h:mm:ss a') : 'Invalid Timestamp',
      s: Math.floor(asSeconds).toString(),
      ms: (asSeconds * 1000).toLocaleString('fullwide', {useGrouping:false}),
      ns: (asSeconds * 1000000000).toLocaleString('fullwide', {useGrouping:false})
    });
  }, [tsInput, tsBase]);

  return (
    <div className="tool-page animate-fade-in devops-layout">
      <div className="tool-header">
        <h1 className="heading-secondary">DevOps Toolkit</h1>
        <p className="text-muted">A unified suite for technical chronometric decoding.</p>
      </div>

      {/* Epoch Converter */}
      <div className="devops-card glass-panel">
        <div className="devops-card-header">
          <Clock className="devops-icon" size={24} />
          <h2>Epoch Converter</h2>
          <button className="btn btn-secondary" style={{ marginLeft: 'auto' }} onClick={setCurrentTime}>
            Set to Now
          </button>
        </div>
        <div className="devops-card-content">
          <div className="converter-container" style={{ background: 'none', padding: 0, boxShadow: 'none' }}>
            <div className="converter-section">
              <label className="input-label">Unix Epoch (Seconds)</label>
              <div className="input-with-action">
                <input
                  type="text"
                  className="input-large"
                  value={epoch}
                  onChange={handleEpochChange}
                  placeholder="e.g., 1672531200"
                />
                <button
                  className="btn-icon copy-btn"
                  onClick={() => copyToClipboard(epoch, 'epoch')}
                  title="Copy Epoch"
                >
                  {copied === 'epoch' ? <Check size={20} className="success-icon" /> : <Copy size={20} />}
                </button>
              </div>
            </div>
            <div className="converter-divider">
              <div className="divider-icon"><ArrowDownUp size={24} /></div>
            </div>
            <div className="converter-section">
              <label className="input-label">Human Readable Date (Local Time)</label>
              <div className="input-with-action">
                <input
                  type="datetime-local"
                  className="input-large"
                  value={humanDate}
                  onChange={handleHumanChange}
                  step="1"
                />
                <button
                  className="btn-icon copy-btn"
                  onClick={() => copyToClipboard(humanDate, 'human')}
                  title="Copy Date"
                >
                  {copied === 'human' ? <Check size={20} className="success-icon" /> : <Copy size={20} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cron Visualizer */}
      <div className="devops-card glass-panel">
        <div className="devops-card-header">
          <CalendarCheck2 className="devops-icon" size={24} />
          <h2>Cron Expression Visualizer</h2>
        </div>
        <div className="devops-card-content">
          <div style={{ display: 'flex', gap: '1rem', width: '100%' }}>
            <input 
              type="text" 
              className="input-base" 
              value={cronInput}
              onChange={(e) => setCronInput(e.target.value)}
              placeholder="* * * * *"
              style={{ flex: 1 }}
            />
            <select
              className="input-base select-preset"
              style={{ width: 'auto', minWidth: '220px', cursor: 'pointer' }}
              value={
                ['* * * * *', '*/5 * * * *', '*/15 * * * *', '*/30 * * * *', '0 * * * *', '0 0 * * *', '0 12 * * *', '0 0 * * 0', '0 0 * * 1', '0 0 * * 1-5', '0 9-17 * * 1-5', '0 0 1 * *', '0 0 1 1 *'].includes(cronInput)
                  ? cronInput
                  : 'custom'
              }
              onChange={(e) => setCronInput(e.target.value)}
            >
              <option value="custom" disabled>Common Presets...</option>
              <option value="* * * * *">Every minute (* * * * *)</option>
              <option value="*/5 * * * *">Every 5 minutes (*/5 * * * *)</option>
              <option value="*/15 * * * *">Every 15 minutes (*/15 * * * *)</option>
              <option value="*/30 * * * *">Every 30 minutes (*/30 * * * *)</option>
              <option value="0 * * * *">Hourly (0 * * * *)</option>
              <option value="0 0 * * *">Daily at midnight (0 0 * * *)</option>
              <option value="0 12 * * *">Daily at noon (0 12 * * *)</option>
              <option value="0 0 * * 0">Every Sunday (0 0 * * 0)</option>
              <option value="0 0 * * 1">Every Monday (0 0 * * 1)</option>
              <option value="0 0 * * 1-5">Every weekday (0 0 * * 1-5)</option>
              <option value="0 9-17 * * 1-5">Business hours (0 9-17 * * 1-5)</option>
              <option value="0 0 1 * *">Monthly on the 1st (0 0 1 * *)</option>
              <option value="0 0 1 1 *">Yearly on Jan 1st (0 0 1 1 *)</option>
            </select>
          </div>
          <div className={`cron-translation ${cronEnglish.includes('Invalid') ? 'text-danger' : 'text-success'}`}>
            {cronEnglish || 'Waiting for valid cron expression...'}
          </div>
          {cronNextRuns.length > 0 && (
            <div className="cron-runs">
              <h4 className="cron-runs-title">Next 5 Scheduled Runs (Local Time)</h4>
              <ul className="runs-list">
                {cronNextRuns.map((run, i) => <li key={i}>{run}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* ISO Formatter */}
      <div className="devops-card glass-panel">
        <div className="devops-card-header">
          <FileDigit className="devops-icon" size={24} />
          <h2>ISO 8601 / Date Formatter</h2>
        </div>
        <div className="devops-card-content">
          <input 
            type="text" 
            className="input-base" 
            value={isoInput}
            onChange={(e) => setIsoInput(e.target.value)}
            placeholder="Paste any date string..."
          />
          {parsedDates ? (
            <div className="parsed-grid">
              <div className="parsed-item">
                <label>UTC</label>
                <div className="parsed-val">{parsedDates.utc}</div>
              </div>
              <div className="parsed-item">
                <label>Local Time</label>
                <div className="parsed-val">{parsedDates.local}</div>
              </div>
              <div className="parsed-item">
                <label>RFC 3339</label>
                <div className="parsed-val">{parsedDates.rfc3339}</div>
              </div>
              <div className="parsed-item">
                <label>Epoch (MS)</label>
                <div className="parsed-val">{parsedDates.ms}</div>
              </div>
            </div>
          ) : (
            <div className="devops-hint text-muted">Unable to parse valid date structure.</div>
          )}
        </div>
      </div>

      {/* Timestamp Precision Toggle */}
      <div className="devops-card glass-panel">
        <div className="devops-card-header">
          <TerminalSquare className="devops-icon" size={24} />
          <h2>Timestamp Precision Toggle</h2>
        </div>
        <div className="devops-card-content">
          <div className="ts-input-group">
            <input 
              type="text" 
              className="input-base" 
              style={{flex: 1}}
              value={tsInput}
              onChange={(e) => setTsInput(e.target.value)}
              placeholder="E.g. 1672531200000"
            />
            <select 
              className="input-base" 
              style={{width: 'auto'}}
              value={tsBase}
              onChange={(e) => setTsBase(e.target.value)}
            >
              <option value="seconds">Seconds (Unix/Go)</option>
              <option value="milliseconds">Milliseconds (JS/Java)</option>
              <option value="nanoseconds">Nanoseconds (Python/Go)</option>
            </select>
          </div>
          
          {tsConversions ? (
            <div className="ts-results">
               <div className="ts-highlight">{tsConversions.dateStr}</div>
               <div className="ts-grid">
                  <div className="parsed-item">
                    <label>Seconds</label>
                    <div className="parsed-val">{tsConversions.s}</div>
                  </div>
                  <div className="parsed-item">
                    <label>Milliseconds</label>
                    <div className="parsed-val">{tsConversions.ms}</div>
                  </div>
                  <div className="parsed-item">
                    <label>Nanoseconds</label>
                    <div className="parsed-val">{tsConversions.ns}</div>
                  </div>
               </div>
            </div>
          ) : (
             <div className="devops-hint text-muted">Awaiting numeric input.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DevOps;
