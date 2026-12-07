import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

/** @typedef {import('../types/workout').Workout} Workout */
/** @typedef {import('../types/workout').NewWorkout} NewWorkout */

/**
 * @typedef {Object} WorkoutContextValue
 * @property {Workout[]} workouts
 * @property {(workout: NewWorkout) => void} addWorkout
 * @property {(id: string) => void} toggleWorkout
 * @property {(id: string) => void} deleteWorkout
 */

const WorkoutContext = createContext(
  /** @type {WorkoutContextValue | null} */ (null)
);

const STORAGE_KEY = 'athlete-workouts';

/** @type {Workout[]} */
const starterWorkouts = [
  {
    id: '1',
    name: 'Lower Body Strength',
    type: 'Strength',
    duration: 60,
    date: '2026-11-16',
    exercises: 'Squats, Romanian Deadlifts, Lunges',
    completed: false,
  },
  {
    id: '2',
    name: 'Speed and Agility',
    type: 'Speed',
    duration: 45,
    date: '2026-11-17',
    exercises: 'Sprints, Cone Drills, Ladder Drills',
    completed: false,
  },
  {
    id: '3',
    name: 'Upper Body Strength',
    type: 'Strength',
    duration: 60,
    date: '2026-11-18',
    exercises: 'Bench Press, Rows, Shoulder Press',
    completed: false,
  },
];

/**
 * @param {string} [userId]
 * @returns {string}
 */
export function getWorkoutStorageKey(userId) {
  return userId
    ? `${STORAGE_KEY}:${userId}`
    : STORAGE_KEY;
}

/**
 * @param {unknown} value
 * @returns {value is Workout}
 */
function isValidWorkout(value) {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const workout =
    /** @type {Record<string, unknown>} */ (value);

  return (
    typeof workout.id === 'string' &&
    typeof workout.name === 'string' &&
    typeof workout.type === 'string' &&
    typeof workout.duration === 'number' &&
    Number.isFinite(workout.duration) &&
    workout.duration > 0 &&
    typeof workout.date === 'string' &&
    typeof workout.exercises === 'string' &&
    typeof workout.completed === 'boolean'
  );
}

/**
 * @param {string} storageKey
 * @returns {Workout[]}
 */
function loadWorkouts(storageKey) {
  try {
    const saved = localStorage.getItem(storageKey);

    if (saved !== null) {
      const parsed = JSON.parse(saved);

      if (
        Array.isArray(parsed) &&
        parsed.every(isValidWorkout)
      ) {
        return parsed;
      }
    }
  } catch {
    console.warn('Unable to load saved workouts.');
  }

  return starterWorkouts.map(workout => ({
    ...workout,
  }));
}

/**
 * @param {{
 *   children: import('react').ReactNode,
 *   userId?: string
 * }} props
 */
export function WorkoutProvider({ children, userId }) {
  const storageKey = getWorkoutStorageKey(userId);

  return (
    <WorkoutStore key={storageKey} storageKey={storageKey}>
      {children}
    </WorkoutStore>
  );
}

/**
 * @param {{
 *   children: import('react').ReactNode,
 *   storageKey: string
 * }} props
 */
function WorkoutStore({ children, storageKey }) {
  const [workouts, setWorkouts] = useState(
    () => loadWorkouts(storageKey)
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(workouts)
      );
    } catch {
      console.warn('Unable to save workouts.');
    }
  }, [workouts, storageKey]);

  /** @param {NewWorkout} workout */
  function addWorkout(workout) {
    const newWorkout = {
      ...workout,
      id: crypto.randomUUID(),
      completed: false,
    };

    setWorkouts(previous => [
      ...previous,
      newWorkout,
    ]);
  }

  /** @param {string} id */
  function toggleWorkout(id) {
    setWorkouts(previous =>
      previous.map(workout =>
        workout.id === id
          ? {
              ...workout,
              completed: !workout.completed,
            }
          : workout
      )
    );
  }

  /** @param {string} id */
  function deleteWorkout(id) {
    setWorkouts(previous =>
      previous.filter(workout => workout.id !== id)
    );
  }

  return (
    <WorkoutContext.Provider
      value={{
        workouts,
        addWorkout,
        toggleWorkout,
        deleteWorkout,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkouts() {
  const context = useContext(WorkoutContext);

  if (!context) {
    throw new Error(
      'useWorkouts must be used within a WorkoutProvider.'
    );
  }

  return context;
}