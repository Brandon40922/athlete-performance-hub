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
 * Validates workout data restored from browser storage.
 *
 * @param {unknown} value
 * @returns {value is Workout}
 */
function isValidWorkout(value) {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const workout = /** @type {Record<string, unknown>} */ (value);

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

/** @returns {Workout[]} */
function loadWorkouts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return starterWorkouts;
    }

    const parsed = JSON.parse(saved);

    if (
      Array.isArray(parsed) &&
      parsed.every(isValidWorkout)
    ) {
      return parsed;
    }

    return starterWorkouts;
  } catch {
    return starterWorkouts;
  }
}

/**
 * Provides shared workout state throughout the application.
 *
 * @param {{ children: import('react').ReactNode }} props
 */
export function WorkoutProvider({ children }) {
  const [workouts, setWorkouts] = useState(loadWorkouts);

  // Persist workout changes without introducing side effects
  // inside React state updater functions.
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(workouts)
      );
    } catch {
      console.warn('Unable to save workouts locally.');
    }
  }, [workouts]);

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
      'useWorkouts must be used inside WorkoutProvider'
    );
  }

  return context;
}