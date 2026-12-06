import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { WorkoutProvider } from '../contexts/WorkoutContext';
import Workouts from '../pages/Workouts';

function renderForm() {
  render(
    <MemoryRouter>
      <WorkoutProvider>
        <Workouts />
      </WorkoutProvider>
    </MemoryRouter>
  );

  fireEvent.click(
    screen.getByRole('button', { name: 'Add Workout' })
  );
}

function fillValidForm() {
  fireEvent.change(
    screen.getByLabelText('Workout Name'),
    { target: { value: 'Defensive Line Training' } }
  );

  fireEvent.change(
    screen.getByLabelText('Workout Type'),
    { target: { value: 'Strength' } }
  );

  fireEvent.change(
    screen.getByLabelText('Duration (minutes)'),
    { target: { value: '60' } }
  );

  fireEvent.change(
    screen.getByLabelText('Workout Date'),
    { target: { value: '2026-12-07' } }
  );

  fireEvent.change(
    screen.getByLabelText('Exercises / Notes'),
    { target: { value: 'Squats, Bench Press, Sled Pushes' } }
  );
}

function submitForm() {
  fireEvent.click(
    screen.getByRole('button', { name: 'Save Workout' })
  );
}

describe('Workout Form Submission', () => {
  it('successfully creates a valid workout', () => {
    renderForm();
    fillValidForm();
    submitForm();

    expect(
      screen.getByText('Defensive Line Training')
    ).toBeInTheDocument();

    expect(
      screen.getByRole('status')
    ).toHaveTextContent('Workout created successfully!');
  });

  it('closes the form after successful submission', () => {
    renderForm();
    fillValidForm();
    submitForm();

    expect(
      screen.queryByRole('heading', {
        name: 'Create a New Workout',
      })
    ).not.toBeInTheDocument();
  });

  it('rejects an empty workout name', () => {
    renderForm();
    submitForm();

    expect(
      screen.getByRole('alert')
    ).toHaveTextContent('Please enter a workout name.');
  });

  it('rejects a whitespace-only workout name', () => {
    renderForm();
    fillValidForm();

    fireEvent.change(
      screen.getByLabelText('Workout Name'),
      { target: { value: '   ' } }
    );

    submitForm();

    expect(
      screen.getByRole('alert')
    ).toHaveTextContent('Please enter a workout name.');
  });

  it('rejects a missing workout date', () => {
    renderForm();
    fillValidForm();

    fireEvent.change(
      screen.getByLabelText('Workout Date'),
      { target: { value: '' } }
    );

    submitForm();

    expect(
      screen.getByRole('alert')
    ).toHaveTextContent('Please select a workout date.');
  });

  it.each(['0', '-15', '1441', '2.5', ''])(
    'rejects an invalid duration of "%s"',
    value => {
      renderForm();
      fillValidForm();

      fireEvent.change(
        screen.getByLabelText('Duration (minutes)'),
        { target: { value } }
      );

      submitForm();

      expect(
        screen.getByRole('alert')
      ).toHaveTextContent(
        'Duration must be a whole number between 1 and 1440 minutes.'
      );
    }
  );

  it('saves submitted workouts to localStorage', () => {
    renderForm();
    fillValidForm();
    submitForm();

    const stored = JSON.parse(
      localStorage.getItem('athlete-workouts')
    );

    expect(stored).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'Defensive Line Training',
          duration: 60,
          completed: false,
        }),
      ])
    );
  });

  it('renders HTML input as text instead of executable markup', () => {
    renderForm();
    fillValidForm();

    const unsafeInput = '<img src=x onerror=alert(1)>';

    fireEvent.change(
      screen.getByLabelText('Workout Name'),
      { target: { value: unsafeInput } }
    );

    submitForm();

    const heading = screen.getByRole('heading', {
      name: unsafeInput,
    });

    expect(heading).toBeInTheDocument();
    expect(heading.querySelector('img')).toBeNull();
  });
});