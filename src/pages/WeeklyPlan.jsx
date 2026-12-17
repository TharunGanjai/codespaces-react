import { useState, useRef } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Play,
  ChevronDown,
  ChevronUp,
  Timer,
  ExternalLink,
  Dumbbell,
  Sparkles,
  RotateCcw,
  Lock,
} from 'lucide-react';
import useGymTracker from '../hooks/useGymTracker';
import RestTimer from '../components/tracker/RestTimer';
import { mondayWorkout } from '../workouts/monday/mondayWorkout';
import { tuesdayWorkout } from '../workouts/tuesday/tuesdayWorkout';
import { wednesdayWorkout } from '../workouts/wednesday/wednesdayWorkout';
import { thursdayWorkout } from '../workouts/thursday/thursdayWorkout';
import { fridayWorkout } from '../workouts/friday/fridayWorkout';
import { equipmentVideos } from '../utils/equipmentVideos';
import './WeeklyPlan.css';

const WEEK_DAYS = [
  {
    key: 'monday',
    short: 'Mon',
    label: 'Monday',
    plannedFocus: 'Chest, Triceps & Abs',
    workout: mondayWorkout,
  },
  {
    key: 'tuesday',
    short: 'Tue',
    label: 'Tuesday',
    plannedFocus: 'Back & Biceps',
    workout: tuesdayWorkout,
  },
  {
    key: 'wednesday',
    short: 'Wed',
    label: 'Wednesday',
    plannedFocus: 'Legs & Abs',
    workout: wednesdayWorkout,
  },
  {
    key: 'thursday',
    short: 'Thu',
    label: 'Thursday',
    plannedFocus: 'Shoulders & Upper Chest',
    workout: thursdayWorkout,
  },
  {
    key: 'friday',
    short: 'Fri',
    label: 'Friday',
    plannedFocus: 'Back, Arms & Abs',
    workout: fridayWorkout,
  },
];

export default function WeeklyPlan() {
  const {
    currentWeek,
    isCompleted,
    setDateCompleted,
    toggleExercise,
    isExerciseDone,
    resetExercisesForDate,
    setExerciseWeight,
    getExerciseWeight,
  } = useGymTracker();

  // Start on Monday so you can test and confirm the Monday design first
  const [selectedIndex, setSelectedIndex] = useState(() => {
  const todayIdx = currentWeek.findIndex((d) => d.isToday);
  return todayIdx >= 0 ? todayIdx : 0;
});
  const [warmupChecked, setWarmupChecked] = useState({});
  const [openVideoId, setOpenVideoId] = useState(null);
  const [timerTrigger, setTimerTrigger] = useState(null);
  const timerRef = useRef(null);

  const selectedDay = WEEK_DAYS[selectedIndex];
  const weekDateInfo = currentWeek[selectedIndex];
  const activeDateKey = weekDateInfo?.dateKey;
  const workout = selectedDay.workout;

  const dayCompleted = activeDateKey ? isCompleted(activeDateKey) : false;

  const totalExercises = workout ? workout.exercises.length : 0;
  const completedExercisesCount = workout
    ? workout.exercises.filter((ex) => isExerciseDone(activeDateKey, ex.id))
        .length
    : 0;
  const exercisePercent =
    totalExercises > 0
      ? Math.round((completedExercisesCount / totalExercises) * 100)
      : 0;

  const handleStartRest = (seconds) => {
    setTimerTrigger({ id: Date.now(), seconds });
    timerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const toggleWarmup = (id) => {
    setWarmupChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="plan-page">
      {/* Mon–Fri Day Switcher */}
      <nav className="day-tabs" aria-label="Select workout day">
        {WEEK_DAYS.map((day, idx) => {
          const dateObj = currentWeek[idx];
          const done = dateObj ? isCompleted(dateObj.dateKey) : false;
          return (
            <button
              key={day.key}
              type="button"
              className={`day-tab ${selectedIndex === idx ? 'active' : ''}`}
              onClick={() => {
                setSelectedIndex(idx);
                setOpenVideoId(null);
              }}
            >
              <span className="day-tab-short">{day.short}</span>
              <span className="day-tab-date">{dateObj?.dayNumber}</span>
              {done && <span className="day-tab-dot" aria-label="Completed" />}
            </button>
          );
        })}
      </nav>

      {/* If Day Isn't Built Yet (Tue–Fri) */}
      {!workout ? (
        <section className="card coming-card">
          <span className="badge-gold">{selectedDay.label.toUpperCase()}</span>
          <h2>{selectedDay.plannedFocus}</h2>
          <p className="coming-sub">
            Review Monday&rsquo;s layout first—once you confirm it, we&rsquo;ll
            add {selectedDay.label} ({selectedDay.plannedFocus}) inside{' '}
            <code>src/workouts/{selectedDay.key}/</code>.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setSelectedIndex(0)}
          >
            Back to Monday
          </button>
        </section>
      ) : (
        <>
          {/* Day Hero Banner */}
          <section className={`card workout-hero ${dayCompleted ? 'card-gold' : ''}`}>
            <div className="workout-hero-top">
              <div>
                <span className="badge-gold">
                  {workout.day.toUpperCase()} &bull; {activeDateKey}
                </span>
                <h1 className="workout-title">
                  {workout.title.split('&')[0]}
                  {workout.title.includes('&') && (
                    <span className="text-gold">
                      &amp;{workout.title.split('&')[1]}
                    </span>
                  )}
                </h1>
                <div className="workout-meta-row">
                  <span className="meta-chip">
                    <Clock size={13} /> ~{workout.estimatedMinutes} min
                  </span>
                  <span className="meta-chip">
                    <Dumbbell size={13} /> {totalExercises} exercises
                  </span>
                  {workout.muscles.map((m) => (
                    <span key={m} className="ex-muscle-tag">
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              {completedExercisesCount > 0 && (
                <button
                  type="button"
                  className="reset-checks-btn"
                  onClick={() => resetExercisesForDate(activeDateKey)}
                >
                  <RotateCcw size={13} />
                  <span>Reset Checks</span>
                </button>
              )}
            </div>

            <div>
              <div className="workout-progress-row">
                <span>
                  Session Progress:{' '}
                  <strong style={{ color: 'var(--text-primary)' }}>
                    {completedExercisesCount} / {totalExercises} exercises
                  </strong>
                </span>
                <span>{exercisePercent}%</span>
              </div>
              <div className="progress-track" style={{ marginBottom: 0 }}>
                <div
                  className={`progress-fill ${exercisePercent === 100 ? 'full' : ''}`}
                  style={{ width: `${exercisePercent}%` }}
                />
              </div>
            </div>
          </section>

          {/* Built-in Rest Timer */}
          <div ref={timerRef}>
            <RestTimer externalTrigger={timerTrigger} />
          </div>

          {/* STEP 1: Warm-Up */}
          <section className="card">
            <div className="phase-header">
              <h2 className="phase-title">
                <Flame size={18} className="icon-gold" />
                <span>Warm-Up</span>
              </h2>
              <span className="phase-step">Step 1 &bull; 5 min</span>
            </div>

            <div className="warmup-list">
              {workout.warmup.map((item) => {
                const checked = Boolean(warmupChecked[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`warmup-item ${checked ? 'done' : ''}`}
                    onClick={() => toggleWarmup(item.id)}
                  >
                    {checked ? (
                      <CheckCircle2
                        size={18}
                        className="icon-gold"
                        style={{ flexShrink: 0, marginTop: '2px' }}
                      />
                    ) : (
                      <Circle
                        size={18}
                        className="icon-blue"
                        style={{ flexShrink: 0, marginTop: '2px' }}
                      />
                    )}
                    <div style={{ width: '100%' }}>
                      <div className="warmup-item-top">
                        <span className="warmup-name">{item.title}</span>
                        <span className="warmup-duration">{item.duration}</span>
                      </div>
                      <p className="warmup-detail">{item.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* STEP 2: Main Workout Exercises (In Order) */}
          <section>
            <div className="phase-header" style={{ padding: '0 4px' }}>
              <h2 className="phase-title">
                <Dumbbell size={18} className="icon-blue" />
                <span>Main Workout (Follow in Order)</span>
              </h2>
              <span className="phase-step">Step 2 &bull; {totalExercises} Moves</span>
            </div>

            <div className="exercise-list">
              {workout.exercises.map((ex) => {
                const done = isExerciseDone(activeDateKey, ex.id);
                const video = ex.videoOverride || equipmentVideos[ex.equipmentId];
                const isVideoOpen = openVideoId === ex.id;
                const savedWeight = getExerciseWeight(ex.id);

                return (
                  <article
                    key={ex.id}
                    className={`card exercise-card ${done ? 'done' : ''}`}
                  >
                    <div className="exercise-top">
                      <div className="exercise-title-group">
                        <span className="exercise-num">#{ex.order}</span>
                        <div>
                          <div className="exercise-tags">
                            <span className="ex-muscle-tag">{ex.muscle}</span>
                            <span className="ex-equip-tag">{ex.equipmentName}</span>
                          </div>
                          <h3 className="exercise-name">{ex.name}</h3>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={`check-toggle-btn ${done ? 'done' : ''}`}
                        onClick={() => toggleExercise(activeDateKey, ex.id)}
                        aria-pressed={done}
                      >
                        {done ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                        <span>{done ? 'Done' : 'Check'}</span>
                      </button>
                    </div>

                    {/* Sets / Reps / Weight (kg) */}
                    <div className="ex-stats-row">
                      <div className="ex-stat-box">
                        <span className="ex-stat-label">Sets &times; Reps</span>
                        <span className="ex-stat-val">
                          {ex.sets} &times; {ex.reps}
                        </span>
                      </div>

                      <div className="ex-stat-box">
                        <span className="ex-stat-label">Rest</span>
                        <span className="ex-stat-val">{ex.restSeconds} sec</span>
                      </div>

                      <div className="ex-stat-box">
                        <label
                          htmlFor={`weight-${ex.id}`}
                          className="ex-stat-label"
                        >
                          Your Weight
                        </label>
                        <div className="weight-input-wrap">
                          <input
                            id={`weight-${ex.id}`}
                            type="text"
                            inputMode="decimal"
                            placeholder="0"
                            value={savedWeight}
                            onChange={(e) =>
                              setExerciseWeight(ex.id, e.target.value)
                            }
                            className="weight-input"
                          />
                          <span className="weight-unit">kg</span>
                        </div>
                      </div>
                    </div>

                    {/* Clear Form Cue */}
                    <p className="exercise-cue">{ex.quickCue}</p>

                    {/* Timer & Video Actions */}
                    <div className="ex-actions-row">
                      <button
                        type="button"
                        className="ex-action-btn"
                        onClick={() => handleStartRest(ex.restSeconds)}
                      >
                        <Timer size={15} />
                        <span>Start {ex.restSeconds}s Rest</span>
                      </button>

                      {video && (
                        <button
                          type="button"
                          className={`ex-action-btn ${isVideoOpen ? 'video-open' : ''}`}
                          onClick={() =>
                            setOpenVideoId((prev) => (prev === ex.id ? null : ex.id))
                          }
                        >
                          <Play size={14} />
                          <span>{isVideoOpen ? 'Hide Video' : 'Form Video'}</span>
                          {isVideoOpen ? (
                            <ChevronUp size={15} />
                          ) : (
                            <ChevronDown size={15} />
                          )}
                        </button>
                      )}
                    </div>

                    {/* Inline Form Video */}
                    {isVideoOpen && video && (
                      <div className="ex-video-wrap">
                        <div className="ex-video-top">
                          <span>{video.channel}</span>
                          <a
                            href={video.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="yt-ext-link"
                          >
                            <span>Open in YouTube</span>
                            <ExternalLink size={12} />
                          </a>
                        </div>
                        <div className="ex-video-frame">
                          <iframe
                            src={`https://www.youtube.com/embed/${video.videoId}?autoplay=1&rel=0`}
                            title={video.title}
                            referrerPolicy="strict-origin-when-cross-origin"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          {/* STEP 3: Cool-Down */}
          <section className="card">
            <div className="phase-header">
              <h2 className="phase-title">
                <Sparkles size={18} className="icon-blue" />
                <span>Cool-Down Stretches</span>
              </h2>
              <span className="phase-step">Step 3 &bull; 3 min</span>
            </div>
            <ul className="cooldown-list">
              {workout.cooldown.map((stretch, idx) => (
                <li key={idx}>{stretch}</li>
              ))}
            </ul>
          </section>

          {/* Sync Day Completion with Home & History */}
          <section className={`card complete-card ${dayCompleted ? 'card-gold' : ''}`}>
            <div>
              <h3>
                {dayCompleted
                  ? `${workout.day} Logged to Calendar!`
                  : `Finished ${workout.day}'s Session?`}
              </h3>
              <p className="quick-link-sub">
                {weekDateInfo?.isFuture
                  ? 'You can mark this day complete once it arrives.'
                  : 'Syncs directly with your Home dashboard & Monthly History.'}
              </p>
            </div>

            <button
              type="button"
              disabled={weekDateInfo?.isFuture}
              onClick={() => setDateCompleted(activeDateKey, !dayCompleted)}
              className={`complete-btn ${dayCompleted ? 'done' : 'btn-primary'}`}
            >
              {weekDateInfo?.isFuture ? (
                <Lock size={18} />
              ) : dayCompleted ? (
                <CheckCircle2 size={18} />
              ) : (
                <Circle size={18} />
              )}
              <span>
                {weekDateInfo?.isFuture
                  ? 'Upcoming Day'
                  : dayCompleted
                    ? `${workout.day} Completed`
                    : `Mark ${workout.day} Complete`}
              </span>
            </button>
          </section>
        </>
      )}
    </div>
  );
}