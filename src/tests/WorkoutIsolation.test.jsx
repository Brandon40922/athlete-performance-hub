import { describe, it, expect } from 'vitest';

import {
  render,
  screen,
  fireEvent,
} from '@testing-library/react';

import {
  WorkoutProvider,
  useWorkouts,
  getWorkoutStorageKey,
} from '../contexts/WorkoutContext';

function TestComponent() {
  const { workouts, addWorkout } = useWorkouts();

  return (
    <div>
      {workouts.map(workout => (
        <p key={workout.id}>{workout.name}</p>
      ))}

      <button
        onClick={() =>
          addWorkout({
            name: 'Private Training Session',
            type: 'Strength',
            duration: 60,
            date: '2026-12-07',
            exercises: 'Squats and Deadlifts',
          })
        }
      >
        Add Private Workout
      </button>
    </div>
  );
}

function renderUser(userId) {
  return render(
    <WorkoutProvider userId={userId}>
      <TestComponent />
    </WorkoutProvider>
  );
}

describe('User Workout Isolation', () => {
  it('generates unique storage keys for different users', () => {
    expect(getWorkoutStorageKey('user-a')).toBe(
      'athlete-workouts:user-a'
    );

    expect(getWorkoutStorageKey('user-b')).toBe(
      'athlete-workouts:user-b'
    );
  });

  it('saves workouts under the authenticated user key', () => {
    renderUser('user-a');

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Add Private Workout',
      })
    );

    const stored = JSON.parse(
      localStorage.getItem('athlete-workouts:user-a')
    );

    expect(stored).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'Private Training Session',
        }),
      ])
    );

    expect(
      localStorage.getItem('athlete-workouts:user-b')
    ).toBeNull();
  });

  it('does not display another user’s workouts', () => {
    const firstUser = renderUser('user-a');

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Add Private Workout',
      })
    );

    firstUser.unmount();

    renderUser('user-b');

    expect(
      screen.queryByText('Private Training Session')
    ).not.toBeInTheDocument();
  });

  it('restores workouts when the original user returns', () => {
    const firstUser = renderUser('user-a');

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Add Private Workout',
      })
    );

    firstUser.unmount();

    const secondUser = renderUser('user-b');

    secondUser.unmount();

    renderUser('user-a');

    expect(
      screen.getByText('Private Training Session')
    ).toBeInTheDocument();
  });

  it('resets workout state when the active user changes', () => {
    const { rerender } = renderUser('user-a');

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Add Private Workout',
      })
    );

    rerender(
      <WorkoutProvider userId="user-b">
        <TestComponent />
      </WorkoutProvider>
    );

    expect(
      screen.queryByText('Private Training Session')
    ).not.toBeInTheDocument();

    rerender(
      <WorkoutProvider userId="user-a">
        <TestComponent />
      </WorkoutProvider>
    );

    expect(
      screen.getByText('Private Training Session')
    ).toBeInTheDocument();
  });

  it('does not expose legacy shared workouts to authenticated users', () => {
    localStorage.setItem(
      'athlete-workouts',
      JSON.stringify([
        {
          id: 'legacy-1',
          name: 'Legacy Shared Workout',
          type: 'Strength',
          duration: 45,
          date: '2026-12-06',
          exercises: 'Bench Press',
          completed: false,
        },
      ])
    );

    renderUser('user-a');

    expect(
      screen.queryByText('Legacy Shared Workout')
    ).not.toBeInTheDocument();
  });
});