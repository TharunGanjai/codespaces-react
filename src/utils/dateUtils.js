const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Format any Date object as local YYYY-MM-DD */
export function formatDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parse a YYYY-MM-DD string back into a local Date at midnight */
export function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Return today's date info */
export function getTodayInfo() {
  const now = new Date();
  return {
    dateKey: formatDateKey(now),
    dayName: DAY_NAMES[now.getDay()],
    formattedDate: now.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    isWeekend: now.getDay() === 0 || now.getDay() === 6,
  };
}

/** Return Monday–Friday dates for the current week */
export function getCurrentWeekDays() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = formatDateKey(today);

  const dayOfWeek = today.getDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(today);
  monday.setDate(today.getDate() + diffToMonday);

  return Array.from({ length: 5 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateKey = formatDateKey(d);
    return {
      dateKey,
      dayName: DAY_NAMES[d.getDay()],
      shortDay: SHORT_DAYS[d.getDay()],
      dayNumber: d.getDate(),
      isToday: dateKey === todayKey,
      isFuture: dateKey > todayKey,
    };
  });
}

/** Calculate Mon–Fri streak (rest days on Sat/Sun don't break it) */
export function calculateStreak(logs) {
  const completedKeys = Object.keys(logs)
    .filter((key) => logs[key]?.completed)
    .sort();

  if (completedKeys.length === 0) return 0;

  const earliestKey = completedKeys[0];
  const now = new Date();
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // If today isn't checked yet, start counting from yesterday so the active streak stays intact
  if (!logs[formatDateKey(cursor)]?.completed) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (formatDateKey(cursor) >= earliestKey) {
    const key = formatDateKey(cursor);
    const dayOfWeek = cursor.getDay();

    if (logs[key]?.completed) {
      streak += 1;
    } else if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      break;
    }

    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}