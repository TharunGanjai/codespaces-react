import { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Flame,
  Calendar,
  Trophy,
  Download,
} from 'lucide-react';
import useGymTracker from '../hooks/useGymTracker';
import { formatDateKey, parseDateKey } from '../utils/dateUtils';
import './History.css';

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function History() {
  const { logs, today, stats, toggleDate, isCompleted } = useGymTracker();

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const [viewYear, setViewYear] = useState(currentYear);
  const [viewMonth, setViewMonth] = useState(currentMonth);

  const isCurrentMonth = viewYear === currentYear && viewMonth === currentMonth;

  const monthLabel = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [viewYear, viewMonth]);

  // Build Monday-first calendar cells for the selected month
  const { emptyStartCells, days, monthCompleted, weekdayRate } = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const totalDaysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    // Shift Sunday(0)..Saturday(6) to Monday(0)..Sunday(6)
    const offset = (firstDayOfMonth.getDay() + 6) % 7;

    let completedInMonth = 0;
    let completedWeekdays = 0;
    let elapsedWeekdays = 0;

    const generatedDays = Array.from({ length: totalDaysInMonth }, (_, i) => {
      const dateObj = new Date(viewYear, viewMonth, i + 1);
      const dateKey = formatDateKey(dateObj);
      const dayOfWeek = dateObj.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const isFuture = dateKey > today.dateKey;
      const isToday = dateKey === today.dateKey;
      const done = Boolean(logs[dateKey]?.completed);

      if (done) completedInMonth += 1;
      if (!isWeekend && !isFuture) {
        elapsedWeekdays += 1;
        if (done) completedWeekdays += 1;
      }

      return {
        dateKey,
        dayNumber: i + 1,
        isWeekend,
        isFuture,
        isToday,
        done,
      };
    });

    const rate =
      elapsedWeekdays > 0
        ? Math.round((completedWeekdays / elapsedWeekdays) * 100)
        : 0;

    return {
      emptyStartCells: offset,
      days: generatedDays,
      monthCompleted: completedInMonth,
      weekdayRate: rate,
    };
  }, [viewYear, viewMonth, logs, today.dateKey]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isCurrentMonth) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleExportBackup = () => {
    const dataStr = JSON.stringify(logs, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ironpulse-backup-${today.dateKey}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const recentDates = stats.completedDates.slice(0, 6);

  return (
    <div className="history-page">
      {/* Header */}
      <section className="card history-header">
        <div>
          <span className="badge-gold">CALENDAR LOG</span>
          <h1 className="history-title">
            Workout <span className="text-gold">History</span>
          </h1>
        </div>

        <button
          type="button"
          className="export-btn"
          onClick={handleExportBackup}
        >
          <Download size={16} />
          <span>Export Backup</span>
        </button>
      </section>

      {/* Monthly Summary Stats */}
      <section className="month-stats-grid" aria-label="Monthly statistics">
        <div className="card month-stat-card">
          <div className="month-stat-label">
            <Calendar size={14} className="icon-blue" />
            <span>This Month</span>
          </div>
          <div className="month-stat-value text-gold">{monthCompleted}</div>
          <div className="month-stat-sub">Days logged</div>
        </div>

        <div className="card month-stat-card">
          <div className="month-stat-label">
            <Trophy size={14} className="icon-gold" />
            <span>Mon–Fri Rate</span>
          </div>
          <div className="month-stat-value">{weekdayRate}%</div>
          <div className="month-stat-sub">Consistency</div>
        </div>

        <div className="card month-stat-card">
          <div className="month-stat-label">
            <Flame size={14} className="icon-gold" />
            <span>Streak</span>
          </div>
          <div className="month-stat-value">{stats.currentStreak}</div>
          <div className="month-stat-sub">Current run</div>
        </div>
      </section>

      {/* Interactive Monthly Calendar */}
      <section className="card">
        <div className="calendar-nav">
          <button
            type="button"
            className="month-nav-btn"
            onClick={handlePrevMonth}
            aria-label="Previous month"
          >
            <ChevronLeft size={20} />
          </button>

          <h2 className="calendar-month-label">{monthLabel}</h2>

          <button
            type="button"
            className="month-nav-btn"
            onClick={handleNextMonth}
            disabled={isCurrentMonth}
            aria-label="Next month"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="calendar-weekdays">
          {WEEKDAY_HEADERS.map((label, idx) => (
            <div
              key={label}
              className={`weekday-label ${idx >= 5 ? 'weekend' : ''}`}
            >
              {label}
            </div>
          ))}
        </div>

        <div className="calendar-grid">
          {Array.from({ length: emptyStartCells }).map((_, idx) => (
            <div key={`empty-${idx}`} className="calendar-cell-empty" />
          ))}

          {days.map((cell) => {
            const done = isCompleted(cell.dateKey);
            return (
              <button
                key={cell.dateKey}
                type="button"
                disabled={cell.isFuture}
                onClick={() => toggleDate(cell.dateKey)}
                aria-pressed={done}
                aria-label={`${cell.dateKey}${done ? ' completed' : ''}`}
                className={`calendar-day ${cell.isWeekend ? 'weekend' : ''} ${
                  cell.isToday ? 'today' : ''
                } ${done ? 'done' : ''} ${cell.isFuture ? 'future' : ''}`}
              >
                <span>{cell.dayNumber}</span>
                {done ? (
                  <span className="day-dot" />
                ) : cell.isToday ? (
                  <span className="day-dot today-dot" />
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="calendar-legend">
          <span className="legend-item">
            <span className="legend-swatch swatch-done" />
            Completed
          </span>
          <span className="legend-item">
            <span className="legend-swatch swatch-today" />
            Today
          </span>
          <span className="legend-item">
            <span className="legend-swatch swatch-rest" />
            Sat / Sun (Optional)
          </span>
        </div>
      </section>

      {/* Recent Check-ins */}
      <section className="card">
        <h2 className="section-title">Recent Check-ins</h2>
        {recentDates.length === 0 ? (
          <p className="empty-state">
            No workouts logged yet. Tap any past or current date above to start
            tracking.
          </p>
        ) : (
          <ul className="recent-list">
            {recentDates.map((dateKey) => {
              const dateObj = parseDateKey(dateKey);
              const readable = dateObj.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });

              return (
                <li key={dateKey} className="recent-item">
                  <div>
                    <div className="recent-date-main">{readable}</div>
                    <div className="recent-date-sub">Session completed</div>
                  </div>
                  <CheckCircle2 size={20} className="icon-gold" />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}