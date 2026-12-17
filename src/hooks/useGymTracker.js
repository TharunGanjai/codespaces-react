import { useState, useEffect, useMemo } from 'react';
import {
  formatDateKey,
  parseDateKey,
  getTodayInfo,
  getCurrentWeekDays,
  calculateStreak,
} from '../utils/dateUtils';

const STORAGE_KEY = 'ironpulse_gym_logs_v1';
const WEIGHTS_KEY = 'ironpulse_weights_v1';

function loadJSON(key) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

export default function useGymTracker() {
  const [logs, setLogs] = useState(() => loadJSON(STORAGE_KEY));
  const [weights, setWeights] = useState(() => loadJSON(WEIGHTS_KEY));

  const today = useMemo(() => getTodayInfo(), []);
  const currentWeek = useMemo(() => getCurrentWeekDays(), []);

  // Sync workout logs to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
    } catch (err) {
      console.error('Failed to save gym logs:', err);
    }
  }, [logs]);

  // Sync saved exercise weights (kg) to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(WEIGHTS_KEY, JSON.stringify(weights));
    } catch (err) {
      console.error('Failed to save weights:', err);
    }
  }, [weights]);

  const setDateCompleted = (dateKey, nextCompleted) => {
    if (dateKey > formatDateKey(new Date())) return;

    setLogs((prev) => {
      const existing = prev[dateKey];
      const dayName = parseDateKey(dateKey).toLocaleDateString('en-US', {
        weekday: 'long',
      });

      return {
        ...prev,
        [dateKey]: {
          ...existing,
          completed: nextCompleted,
          dayName,
          checkedAt: nextCompleted ? new Date().toISOString() : null,
          exercises: existing?.exercises || {},
        },
      };
    });
  };

  const toggleDate = (dateKey) => {
    const currentlyDone = Boolean(logs[dateKey]?.completed);
    setDateCompleted(dateKey, !currentlyDone);
  };

  const isCompleted = (dateKey) => Boolean(logs[dateKey]?.completed);

  // Toggle an individual exercise checkbox for a specific date
  const toggleExercise = (dateKey, exerciseId) => {
    setLogs((prev) => {
      const existing = prev[dateKey] || {};
      const existingExercises = existing.exercises || {};
      const nextValue = !existingExercises[exerciseId];
      const dayName =
        existing.dayName ||
        parseDateKey(dateKey).toLocaleDateString('en-US', {
          weekday: 'long',
        });

      return {
        ...prev,
        [dateKey]: {
          completed: Boolean(existing.completed),
          checkedAt: existing.checkedAt || null,
          ...existing,
          dayName,
          exercises: {
            ...existingExercises,
            [exerciseId]: nextValue,
          },
        },
      };
    });
  };

  const isExerciseDone = (dateKey, exerciseId) =>
    Boolean(logs[dateKey]?.exercises?.[exerciseId]);

  const resetExercisesForDate = (dateKey) => {
    setLogs((prev) => {
      const existing = prev[dateKey];
      if (!existing) return prev;

      return {
        ...prev,
        [dateKey]: {
          ...existing,
          exercises: {},
        },
      };
    });
  };

  // Save/read last-lifted weight (kg) per exercise
  const setExerciseWeight = (exerciseId, value) => {
    // Allow empty input or valid numbers like "20" or "12.5"
    if (value !== '' && !/^\d{0,3}(\.\d{0,1})?$/.test(value)) return;

    setWeights((prev) => ({
      ...prev,
      [exerciseId]: value,
    }));
  };

  const getExerciseWeight = (exerciseId) => weights[exerciseId] || '';

  const stats = useMemo(() => {
    const completedDates = Object.keys(logs)
      .filter((key) => logs[key]?.completed)
      .sort()
      .reverse();

    const thisWeekCompleted = currentWeek.filter(
      (d) => logs[d.dateKey]?.completed
    ).length;

    return {
      totalDays: completedDates.length,
      thisWeekCompleted,
      currentStreak: calculateStreak(logs),
      completedDates,
    };
  }, [logs, currentWeek]);

  return {
    logs,
    today,
    currentWeek,
    stats,
    toggleDate,
    setDateCompleted,
    isCompleted,
    toggleExercise,
    isExerciseDone,
    resetExercisesForDate,
    setExerciseWeight,
    getExerciseWeight,
  };
}