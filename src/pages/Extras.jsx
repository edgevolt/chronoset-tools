import { useState, useEffect, useRef, useCallback } from 'react';
import { Zap, Music2, Play, Pause, RotateCcw, Plus, Minus } from 'lucide-react';
import './Extras.css';

// ─────────────────────────────────────────────
// Swatch Internet Time
// ─────────────────────────────────────────────
const InternetTime = () => {
  const [beats, setBeats] = useState('');
  const [bmt, setBmt] = useState('');

  useEffect(() => {
    const tick = () => {
      // Swatch beats are based on UTC+1 (BMT = Biel Mean Time)
      const now = new Date();
      const utcMs = now.getTime() + (now.getTimezoneOffset() * 60000);
      const bmtMs = utcMs + (3600000); // UTC+1
      const bmtDate = new Date(bmtMs);

      const totalMs =
        bmtDate.getHours() * 3600000 +
        bmtDate.getMinutes() * 60000 +
        bmtDate.getSeconds() * 1000 +
        bmtDate.getMilliseconds();

      const beatsVal = (totalMs / 86400).toFixed(2);
      const padded = String(Math.floor(beatsVal)).padStart(3, '0');
      
      setBeats(`@${padded}.${String(beatsVal).split('.')[1]}`);
      setBmt(`${String(bmtDate.getHours()).padStart(2,'0')}:${String(bmtDate.getMinutes()).padStart(2,'0')}:${String(bmtDate.getSeconds()).padStart(2,'0')} BMT`);
    };

    tick();
    const t = setInterval(tick, 50); // 50ms for smooth decimal update
    return () => clearInterval(t);
  }, []);

  // Calculate the sweep angle for the dial (beats 0–1000 → 0–360deg)
  const beatNum = parseFloat(beats.replace('@','')) || 0;
  const sweepDeg = (beatNum / 1000) * 360;

  return (
    <section className="extras-card glass-panel">
      <div className="extras-card-header">
        <Zap className="extras-icon" size={24} />
        <h2>Swatch Internet Time</h2>
        <span className="extras-badge text-muted">.beat</span>
      </div>
      <div className="extras-card-content">
        <div className="beat-layout">
          {/* Circular Dial */}
          <div className="beat-dial">
            <svg viewBox="0 0 100 100" className="beat-svg">
              {/* Track */}
              <circle cx="50" cy="50" r="44" fill="none" stroke="var(--c-surface-hover)" strokeWidth="4" />
              {/* Sweep */}
              <circle
                cx="50" cy="50" r="44"
                fill="none"
                stroke="var(--c-accent-1)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 44}`}
                strokeDashoffset={`${2 * Math.PI * 44 * (1 - beatNum / 1000)}`}
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dashoffset 0.05s linear' }}
              />
              {/* Tick needle */}
              <line
                x1="50" y1="50"
                x2={50 + 36 * Math.sin((sweepDeg * Math.PI) / 180)}
                y2={50 - 36 * Math.cos((sweepDeg * Math.PI) / 180)}
                stroke="var(--c-accent-2)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="50" cy="50" r="3" fill="var(--c-accent-1)" />
            </svg>
            <div className="beat-center-text">
              <span className="beat-big">{beats}</span>
            </div>
          </div>

          <div className="beat-info">
            <div className="beat-stat">
              <span className="beat-stat-label text-muted">Current .beat</span>
              <span className="beat-stat-val">{beats}</span>
            </div>
            <div className="beat-stat">
              <span className="beat-stat-label text-muted">Biel Mean Time</span>
              <span className="beat-stat-val small">{bmt}</span>
            </div>
            <div className="beat-did-you-know glass-panel">
              <p>
                <strong>What is this?</strong> Invented by Swatch in 1998, Internet Time removes all
                time zones by dividing the day into <strong>1,000 .beats</strong> based in Biel,
                Switzerland. 1 .beat = 86.4 seconds. <em>@500</em> is exactly noon in Biel.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────
// Metronome / Pace Ticker
// ─────────────────────────────────────────────
const Metronome = () => {
  const [bpm, setBpm] = useState(120);
  const [isRunning, setIsRunning] = useState(false);
  const [beat, setBeat] = useState(false); // visual flash toggle
  const [beatsPerBar, setBeatsPerBar] = useState(4);
  const [currentBeat, setCurrentBeat] = useState(0);

  const audioCtxRef = useRef(null);
  const nextBeatTimeRef = useRef(0);
  const schedulerTimerRef = useRef(null);
  const beatCountRef = useRef(0);

  const getAudioCtx = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtxRef.current;
  };

  const scheduleClick = useCallback((time, isAccent) => {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    // Accent (downbeat) = higher pitched, slightly louder
    osc.frequency.value = isAccent ? 1000 : 700;
    gain.gain.setValueAtTime(isAccent ? 0.9 : 0.55, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

    osc.start(time);
    osc.stop(time + 0.06);
  }, []);

  const scheduler = useCallback(() => {
    const ctx = getAudioCtx();
    const lookahead = 0.1; // seconds to schedule ahead

    while (nextBeatTimeRef.current < ctx.currentTime + lookahead) {
      const isAccent = beatCountRef.current % beatsPerBar === 0;
      scheduleClick(nextBeatTimeRef.current, isAccent);

      // Visual beat flash
      const delay = Math.max(0, (nextBeatTimeRef.current - ctx.currentTime) * 1000);
      setTimeout(() => {
        setBeat(prev => !prev);
        setCurrentBeat(beatCountRef.current % beatsPerBar);
      }, delay);

      nextBeatTimeRef.current += 60 / bpm;
      beatCountRef.current += 1;
    }
  }, [bpm, beatsPerBar, scheduleClick]);

  useEffect(() => {
    if (isRunning) {
      const ctx = getAudioCtx();
      nextBeatTimeRef.current = ctx.currentTime + 0.05;
      beatCountRef.current = 0;
      schedulerTimerRef.current = setInterval(scheduler, 25);
    } else {
      clearInterval(schedulerTimerRef.current);
    }
    return () => clearInterval(schedulerTimerRef.current);
  }, [isRunning, scheduler]);

  const handleBpmChange = (delta) => {
    setBpm(prev => Math.max(20, Math.min(300, prev + delta)));
  };

  const reset = () => {
    setIsRunning(false);
    setBpm(120);
    setCurrentBeat(0);
    beatCountRef.current = 0;
  };

  return (
    <section className="extras-card glass-panel">
      <div className="extras-card-header">
        <Music2 className="extras-icon" size={24} />
        <h2>Metronome / Pace Ticker</h2>
      </div>
      <div className="extras-card-content">
        {/* Beat dots */}
        <div className="beat-dots">
          {Array.from({ length: beatsPerBar }).map((_, i) => (
            <div
              key={i}
              className={`beat-dot ${isRunning && currentBeat === i ? 'beat-dot-active' : ''} ${i === 0 ? 'beat-dot-accent' : ''}`}
            />
          ))}
        </div>

        {/* Main BPM display */}
        <div className={`metro-display ${isRunning && beat ? 'metro-flash' : ''}`}>
          <div className="metro-bpm">{bpm}</div>
          <div className="metro-bpm-label text-muted">BPM</div>
        </div>

        {/* BPM controls */}
        <div className="metro-bpm-controls">
          <button className="btn btn-secondary bpm-btn" onClick={() => handleBpmChange(-10)}>−10</button>
          <button className="btn btn-secondary bpm-btn" onClick={() => handleBpmChange(-1)}>−1</button>
          <input
            type="range"
            className="bpm-slider"
            min="20" max="300"
            value={bpm}
            onChange={e => setBpm(parseInt(e.target.value))}
          />
          <button className="btn btn-secondary bpm-btn" onClick={() => handleBpmChange(1)}>+1</button>
          <button className="btn btn-secondary bpm-btn" onClick={() => handleBpmChange(10)}>+10</button>
        </div>

        {/* Time signature */}
        <div className="metro-sig">
          <span className="text-muted sig-label">Beats per bar</span>
          <div className="sig-controls">
            {[2, 3, 4, 6, 8].map(n => (
              <button
                key={n}
                className={`btn sig-btn ${beatsPerBar === n ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => { setBeatsPerBar(n); beatCountRef.current = 0; }}
              >
                {n}/4
              </button>
            ))}
          </div>
        </div>

        {/* Play/Reset */}
        <div className="metro-actions">
          <button
            className={`btn ${isRunning ? 'btn-secondary' : 'btn-primary'} metro-play-btn`}
            onClick={() => setIsRunning(!isRunning)}
          >
            {isRunning ? <><Pause size={22} /> Pause</> : <><Play size={22} /> Start</>}
          </button>
          <button className="btn btn-secondary" onClick={reset}>
            <RotateCcw size={18} /> Reset
          </button>
        </div>

        {/* Tempo label */}
        <div className="tempo-label text-muted">
          {bpm < 60 ? 'Larghetto - Very Slow'
            : bpm < 76 ? 'Adagio - Slow'
            : bpm < 108 ? 'Andante - Walking Pace'
            : bpm < 120 ? 'Moderato - Moderate'
            : bpm < 156 ? 'Allegro - Fast'
            : bpm < 176 ? 'Vivace - Very Fast'
            : 'Presto - Extremely Fast'}
        </div>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────
const Extras = () => {
  return (
    <div className="tool-page animate-fade-in extras-layout">
      <div className="tool-header">
        <h1 className="heading-secondary">Extras</h1>
        <p className="text-muted">Quirky and satisfying time curiosities.</p>
      </div>
      <InternetTime />
      <Metronome />
    </div>
  );
};

export default Extras;
