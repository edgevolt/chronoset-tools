import { useState, useEffect } from 'react';
import { DateTime } from 'luxon';
import { ArrowDownUp, Copy, Check } from 'lucide-react';
import './Epoch.css';

const Epoch = () => {
  const [epoch, setEpoch] = useState(() => Math.floor(Date.now() / 1000).toString());
  const [humanDate, setHumanDate] = useState(() => {
    return DateTime.now().startOf('second').toISO({ includeOffset: false });
  });
  
  const [copied, setCopied] = useState(null);

  const handleEpochChange = (e) => {
    const val = e.target.value;
    setEpoch(val);
    if (!val || isNaN(Number(val))) return;
    
    // Parse as seconds
    const dt = DateTime.fromSeconds(Number(val));
    if (dt.isValid) {
      setHumanDate(dt.toISO({ includeOffset: false }));
    }
  };

  const handleHumanChange = (e) => {
    const val = e.target.value;
    setHumanDate(val);
    
    const dt = DateTime.fromISO(val);
    if (dt.isValid) {
      setEpoch(Math.floor(dt.toSeconds()).toString());
    }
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

  return (
    <div className="tool-page animate-fade-in">
      <div className="tool-header flex-header">
        <div>
          <h1 className="heading-secondary">Epoch Converter</h1>
          <p className="text-muted">Instantly convert Unix timestamps to human-readable dates.</p>
        </div>
        <button className="btn btn-secondary" onClick={setCurrentTime}>
          Set to Now
        </button>
      </div>

      <div className="converter-container glass-panel">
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
          <div className="divider-icon">
            <ArrowDownUp size={24} />
          </div>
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
      
      <div className="info-panel glass-panel">
        <h3 className="info-title">What is Unix Epoch Time?</h3>
        <p className="text-muted">
          The Unix epoch (or Unix time/POSIX time) is the number of seconds that have elapsed since January 1, 1970 (midnight UTC/GMT), not counting leap seconds. It is widely used in Unix-like operating systems and programming languages to represent a point in time.
        </p>
      </div>
    </div>
  );
};

export default Epoch;
