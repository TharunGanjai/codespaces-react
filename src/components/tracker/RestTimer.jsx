import { useState, useEffect, useRef } from 'react';
import { Timer, Play, Pause, RotateCcw, Plus, BellRing } from 'lucide-react';
import './RestTimer.css';

const PRESETS = [45, 60, 75, 90];

function formatClock(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function playFinishCue() {
  try {
    if (navigator.vibrate) {
      navigator.vibrate([180, 80, 180]);
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // Ignore audio restrictions on browsers that block auto-sound
  }
}

export default function RestTimer({ externalTrigger }) {
  const [duration, setDuration] = useState(60);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const lastTriggerRef = useRef(null);

  // Allow exercise cards to launch the timer with their exact rest time
  useEffect(() => {
    if (!externalTrigger || externalTrigger.id === lastTriggerRef.current) {
      return;
    }
    lastTriggerRef.current = externalTrigger.id;
    const target = externalTrigger.seconds || 60;
    setDuration(target);
    setSecondsLeft(target);
    setIsFinished(false);
    setIsRunning(true);
  }, [externalTrigger]);

  // Countdown tick
  useEffect(() => {
    if (!isRunning) return undefined;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsRunning(false);
          setIsFinished(true);
          playFinishCue();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  const selectPreset = (sec) => {
    setDuration(sec);
    setSecondsLeft(sec);
    setIsFinished(false);
    setIsRunning(true);
  };

  const togglePlayPause = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(duration);
      setIsFinished(false);
      setIsRunning(true);
      return;
    }
    setIsFinished(false);
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsFinished(false);
    setSecondsLeft(duration);
  };

  const handleAdd15 = () => {
    setDuration((prev) => Math.max(prev, secondsLeft + 15));
    setSecondsLeft((prev) => prev + 15);
    setIsFinished(false);
  };

  const progressPercent =
    duration > 0 ? Math.round(((duration - secondsLeft) / duration) * 100) : 0;

  return (
    <section
      className={`card rest-timer ${isFinished ? 'card-gold' : ''}`}
      aria-label="Rest timer"
    >
      <div className="rest-timer-top">
        <div className="rest-timer-label">
          {isFinished ? (
            <BellRing size={18} className="icon-gold" />
          ) : (
            <Timer size={18} className="icon-blue" />
          )}
          <span>Rest Timer</span>
        </div>

        <span className={`rest-timer-status ${isFinished ? 'done' : ''}`}>
          {isFinished
            ? 'Rest Done — Next Set!'
            : isRunning
              ? 'Resting...'
              : 'Ready'}
        </span>
      </div>

      <div className="rest-timer-display-row">
        <div className={`rest-timer-clock ${isFinished ? 'text-gold' : ''}`}>
          {formatClock(secondsLeft)}
        </div>

        <div className="rest-timer-actions">
          <button
            type="button"
            className="btn-primary timer-btn-main"
            onClick={togglePlayPause}
          >
            {isRunning ? <Pause size={16} /> : <Play size={16} />}
            <span>{isRunning ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start'}</span>
          </button>

          <button
            type="button"
            className="timer-btn-secondary"
            onClick={handleAdd15}
            title="Add 15 seconds"
          >
            <Plus size={14} />
            <span>15s</span>
          </button>

          <button
            type="button"
            className="timer-btn-secondary"
            onClick={handleReset}
            aria-label="Reset timer"
            title="Reset timer"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      <div className="rest-progress-track">
        <div
          className={`rest-progress-fill ${isFinished ? 'done' : ''}`}
          style={{ width: `${isFinished ? 100 : progressPercent}%` }}
        />
      </div>

      <div className="rest-presets">
        {PRESETS.map((sec) => (
          <button
            key={sec}
            type="button"
            className={`preset-btn ${duration === sec ? 'active' : ''}`}
            onClick={() => selectPreset(sec)}
          >
            {sec}s
          </button>
        ))}
      </div>
    </section>
  );
}