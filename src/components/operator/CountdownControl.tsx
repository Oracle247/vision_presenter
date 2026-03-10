import { useState } from 'react';
import { useTimerStore } from '../../stores/timerStore';
import { formatTime } from '../../utils/formatting';

export function CountdownControl() {
  const { durationMs, remainingMs, isRunning, start, pause, resume, stop } = useTimerStore();
  const [inputMinutes, setInputMinutes] = useState(10);

  const handleStart = () => {
    start(inputMinutes * 60 * 1000, 'Countdown');
  };

  return (
    <div className="p-2.5">
      <h3 className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-widest mb-2">
        Timer
      </h3>

      {/* Timer display */}
      <div className="text-center mb-2">
        <span
          className={`text-2xl font-mono font-bold tabular-nums ${
            isRunning && remainingMs <= 30000 && remainingMs > 0
              ? 'text-red-400'
              : remainingMs > 0
                ? 'text-white'
                : 'text-[var(--text-secondary)]/50'
          }`}
        >
          {formatTime(remainingMs)}
        </span>
      </div>

      {/* Duration input (only when not running) */}
      {!isRunning && remainingMs === 0 && (
        <div className="flex items-center justify-center gap-2 mb-2">
          <label className="text-[10px] text-[var(--text-secondary)]">Minutes:</label>
          <input
            type="number"
            min={1}
            max={180}
            value={inputMinutes}
            onChange={(e) => setInputMinutes(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-14 px-2 py-1 text-xs bg-[var(--bg-primary)] border border-[var(--border)] rounded text-[var(--text-primary)] text-center focus:outline-none focus:border-[var(--accent)]"
          />
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-1.5">
        {!isRunning && remainingMs === 0 && (
          <button
            onClick={handleStart}
            className="flex-1 px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors font-medium"
          >
            Start
          </button>
        )}

        {isRunning && (
          <button
            onClick={pause}
            className="flex-1 px-2 py-1 text-xs bg-yellow-600 text-white rounded hover:bg-yellow-700 transition-colors font-medium"
          >
            Pause
          </button>
        )}

        {!isRunning && remainingMs > 0 && (
          <button
            onClick={resume}
            className="flex-1 px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors font-medium"
          >
            Resume
          </button>
        )}

        {(isRunning || remainingMs > 0) && (
          <button
            onClick={stop}
            className="flex-1 px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition-colors font-medium"
          >
            Reset
          </button>
        )}
      </div>

      {/* Progress bar */}
      {durationMs > 0 && (
        <div className="mt-2 h-1 bg-[var(--bg-primary)] rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-100"
            style={{ width: `${(remainingMs / durationMs) * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}
