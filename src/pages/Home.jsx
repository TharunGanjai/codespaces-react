import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  Flame,
  Trophy,
  CalendarCheck,
  Lock,
  ArrowRight,
} from 'lucide-react';
import useGymTracker from '../hooks/useGymTracker';
import './Home.css';

export default function Home() {
  const { today, currentWeek, stats, toggleDate, isCompleted } = useGymTracker();
  const todayDone = isCompleted(today.dateKey);
  const weekPercent = Math.round((stats.thisWeekCompleted / 5) * 100);

  return (
    <div className="home-page">
      {/* Today's Check-in Card */}
      <section className={`card hero-card ${todayDone ? 'card-gold' : ''}`}>
        <div>
          <span className="badge-gold">
            {today.isWeekend ? 'WEEKEND RECOVERY' : "TODAY'S CHECK-IN"}
          </span>
          <h1 className="hero-title">
            {today.dayName}{' '}
            <span className="text-gold">
              {todayDone ? 'Completed' : 'Session'}
            </span>
          </h1>
          <p className="hero-date">{today.formattedDate}</p>
        </div>

        <button
          type="button"
          onClick={() => toggleDate(today.dateKey)}
          className={`checkin-btn ${todayDone ? 'completed' : 'btn-primary'}`}
        >
          {todayDone ? <CheckCircle2 size={20} /> : <Circle size={20} />}
          <span>
            {todayDone
              ? 'Workout Checked In'
              : today.isWeekend
                ? 'Log Bonus Workout'
                : 'Mark Today Complete'}
          </span>
        </button>
      </section>

      {/* Live Stats */}
      <section className="stats-grid" aria-label="Workout statistics">
        <div className="card stat-card">
          <div className="stat-header">
            <Trophy size={15} className="icon-gold" />
            <span>Total Days</span>
          </div>
          <div className="stat-value text-gold">{stats.totalDays}</div>
          <div className="stat-sub">All-time</div>
        </div>

        <div className="card stat-card">
          <div className="stat-header">
            <Flame size={15} className="icon-gold" />
            <span>Streak</span>
          </div>
          <div className="stat-value">{stats.currentStreak}</div>
          <div className="stat-sub">
            {stats.currentStreak === 1 ? 'Day active' : 'Days active'}
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-header">
            <CalendarCheck size={15} className="icon-blue" />
            <span>This Week</span>
          </div>
          <div className="stat-value">
            {stats.thisWeekCompleted}
            <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>
              /5
            </span>
          </div>
          <div className="stat-sub">{weekPercent}% goal</div>
        </div>
      </section>

      {/* Interactive Monday–Friday Tracker */}
      <section className="card">
        <div className="section-header">
          <h2 className="section-title">This Week (Mon–Fri)</h2>
          <span className="section-hint">Tap any date to check off</span>
        </div>

        <div className="progress-track" aria-label="Weekly progress">
          <div
            className={`progress-fill ${stats.thisWeekCompleted === 5 ? 'full' : ''}`}
            style={{ width: `${weekPercent}%` }}
          />
        </div>

        <div className="week-grid">
          {currentWeek.map((day) => {
            const done = isCompleted(day.dateKey);
            return (
              <button
                key={day.dateKey}
                type="button"
                disabled={day.isFuture}
                onClick={() => toggleDate(day.dateKey)}
                className={`day-pill ${day.isToday ? 'today' : ''} ${
                  done ? 'done' : ''
                } ${day.isFuture ? 'future' : ''}`}
                aria-pressed={done}
                title={
                  day.isFuture
                    ? `${day.dayName} (upcoming)`
                    : `Toggle ${day.dayName}`
                }
              >
                <span className="day-short">{day.shortDay}</span>
                <span className="day-num">{day.dayNumber}</span>
                {day.isFuture ? (
                  <Lock size={16} />
                ) : done ? (
                  <CheckCircle2 size={18} className="icon-gold" />
                ) : (
                  <Circle size={18} className="icon-blue" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Navigation */}
      <section className="quick-links">
        <Link to="/plan" className="card quick-link-card">
          <div>
            <h3>Weekly Split (Mon–Fri)</h3>
            <p className="quick-link-sub">View daily muscle groups & exercises</p>
          </div>
          <ArrowRight size={20} className="icon-blue" />
        </Link>

        <Link to="/history" className="card quick-link-card">
          <div>
            <h3>Full Calendar History</h3>
            <p className="quick-link-sub">Check or edit any past workout date</p>
          </div>
          <ArrowRight size={20} className="icon-gold" />
        </Link>
      </section>
    </div>
  );
}