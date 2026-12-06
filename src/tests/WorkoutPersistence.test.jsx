import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  WorkoutProvider,
  useWorkouts,
} from '../contexts/WorkoutContext';

const STORAGE_KEY = 'athlete-workouts';

const savedWorkout = {
  id: 'saved-1',
  name: 'Saved Strength Workout',
  type: 'Strength',
  duration: 60,
  date: '2026-12-06',
  exercises: 'Squats and Bench Press',
  completed: false,
};

function TestComponent() {
  const {
    workouts,
    addWorkout,
    toggleWorkout,
    deleteWorkout,
  } = useWorkouts();

  return (
    <div>
      <p>Workout Count: {workouts.length}</p>

      {workouts.map(workout => (
        <div key={workout.id}>
          <p>{workout.name}</p>
          <p>
            {workout.completed ? 'Completed' : 'Upcoming'}
          </p>
        </div>
      ))}

      <button
        onClick={() =>
          addWorkout({
            name: 'New Training Session',
            type: 'Strength',
            duration: 45,
            date: '2026-12-07',
            exercises: 'Deadlifts',
          })
        }
      >
        Add Workout
      </button>

      <button onClick={() => toggleWorkout('saved-1')}>
        Toggle Workout
      </button>

      <button onClick={() => deleteWorkout('saved-1')}>
        Delete Workout
      </button>
    </div>
  );
}

function renderProvider() {
  return render(
    <WorkoutProvider>
      <TestComponent />
    </WorkoutProvider>
  );
}

describe('Workout LocalStorage Persistence', () => {
  it('restores previously saved workouts', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([savedWorkout])
    );

    renderProvider();

    expect(
      screen.getByText('Saved Strength Workout')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Workout Count: 1')
    ).toBeInTheDocument();
  });

  it('saves newly created workouts to localStorage', () => {
    renderProvider();

    fireEvent.click(
      screen.getByRole('button', { name: 'Add Workout' })
    );

    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    expect(stored).toHaveLength(4);

    expect(stored).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'New Training Session',
          completed: false,
        }),
      ])
    );
  });

  it('preserves workouts after remounting the provider', () => {
    const firstRender = renderProvider();

    fireEvent.click(
      screen.getByRole('button', { name: 'Add Workout' })
    );

    firstRender.unmount();

    renderProvider();

    expect(
      screen.getByText('New Training Session')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Workout Count: 4')
    ).toBeInTheDocument();
  });

  it('persists workout completion changes', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([savedWorkout])
    );

    renderProvider();

    fireEvent.click(
      screen.getByRole('button', { name: 'Toggle Workout' })
    );

    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    expect(stored[0].completed).toBe(true);
  });

  it('persists deleted workouts', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([savedWorkout])
    );

    renderProvider();

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete Workout' })
    );

    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    expect(stored).toEqual([]);
  });

  it('handles corrupted localStorage data', () => {
    localStorage.setItem(
      STORAGE_KEY,
      'invalid-json'
    );

    renderProvider();

    expect(
      screen.getByText('Workout Count: 3')
    ).toBeInTheDocument();
  });

  it('handles incorrectly structured saved data', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ invalid: true })
    );

    renderProvider();

    expect(
      screen.getByText('Workout Count: 3')
    ).toBeInTheDocument();
  });

  it('preserves an intentionally empty workout list', () => {
    localStorage.setItem(STORAGE_KEY, '[]');

    renderProvider();

    expect(
      screen.getByText('Workout Count: 0')
    ).toBeInTheDocument();
  });
});