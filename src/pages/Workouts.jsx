import { useState } from 'react';
import { Plus, Dumbbell } from 'lucide-react';
import WorkoutCard from '../components/WorkoutCard';
import { useWorkouts } from '../contexts/WorkoutContext';

const initialForm = {
  name: '',
  type: 'Strength',
  duration: 45,
  date: '',
  exercises: '',
};

function Workouts() {
  const { workouts, addWorkout } = useWorkouts();

  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value,
    }));

    setError('');
  }

  function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setSuccess('');

    const name = form.name.trim();
    const duration = Number(form.duration);

    // Validate workout information before saving.
    if (!name) {
      setError('Please enter a workout name.');
      return;
    }

    if (name.length > 100) {
      setError('Workout names cannot exceed 100 characters.');
      return;
    }

    if (!form.date) {
      setError('Please select a workout date.');
      return;
    }

    if (
      !Number.isInteger(duration) ||
      duration < 1 ||
      duration > 1440
    ) {
      setError(
        'Duration must be a whole number between 1 and 1440 minutes.'
      );
      return;
    }

    if (form.exercises.length > 2000) {
      setError('Workout notes cannot exceed 2000 characters.');
      return;
    }

    addWorkout({
      ...form,
      name,
      duration,
      exercises: form.exercises.trim(),
    });

    setForm(initialForm);
    setShowForm(false);
    setFilter('All');
    setSuccess('Workout created successfully!');
  }

  function toggleForm() {
    setShowForm(previous => !previous);
    setError('');
    setSuccess('');
  }

  const filteredWorkouts = workouts.filter(workout => {
    if (filter === 'Completed') return workout.completed;
    if (filter === 'Upcoming') return !workout.completed;
    return true;
  });

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <p className="eyebrow">TRAINING MANAGEMENT</p>
          <h1>My Workouts</h1>
          <p>
            Create, organize, and track your training sessions.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={toggleForm}
          aria-expanded={showForm}
        >
          <Plus size={19} />
          {showForm ? 'Close Form' : 'Add Workout'}
        </button>
      </div>

      {success && (
        <p className="form-success" role="status">
          {success}
        </p>
      )}

      {showForm && (
        <section className="form-card">
          <h2>Create a New Workout</h2>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <label>
                Workout Name
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Example: Leg Day"
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Workout Type
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                >
                  <option>Strength</option>
                  <option>Speed</option>
                  <option>Conditioning</option>
                  <option>Recovery</option>
                </select>
              </label>

              <label>
                Duration (minutes)
                <input
                  type="number"
                  name="duration"
                  min="1"
                  max="1440"
                  step="1"
                  value={form.duration}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Workout Date
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            <label>
              Exercises / Notes
              <textarea
                name="exercises"
                value={form.exercises}
                onChange={handleChange}
                placeholder="Example: Squats, Bench Press, Sprints"
                rows="4"
                maxLength={2000}
              />
            </label>

            <button
              className="btn btn-primary"
              type="submit"
            >
              Save Workout
            </button>
          </form>
        </section>
      )}

      <div className="filter-bar">
        {['All', 'Upcoming', 'Completed'].map(option => (
          <button
            type="button"
            key={option}
            className={
              filter === option ? 'filter active' : 'filter'
            }
            onClick={() => setFilter(option)}
            aria-pressed={filter === option}
          >
            {option}
          </button>
        ))}
      </div>

      {filteredWorkouts.length > 0 ? (
        <div className="workout-grid">
          {filteredWorkouts.map(workout => (
            <WorkoutCard
              key={workout.id}
              workout={workout}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Dumbbell size={42} />
          <h2>No Workouts Found</h2>
          <p>Try another filter or create a new workout.</p>
        </div>
      )}
    </div>
  );
}

export default Workouts;