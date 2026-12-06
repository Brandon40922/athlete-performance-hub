import { Link } from 'react-router-dom';
import { CalendarDays, Clock, CheckCircle2 } from 'lucide-react';
import { useWorkouts } from '../contexts/WorkoutContext';

/**
 * Displays an individual workout and its available actions.
 *
 * @param {{ workout: import('../types/workout').Workout }} props
 */
function WorkoutCard({ workout }) {
  const { toggleWorkout, deleteWorkout } = useWorkouts();

  return (
    <article className="workout-card">
      <div className="card-top">
        <span className="type-badge">{workout.type}</span>

        <span className={workout.completed ? 'status done' : 'status'}>
          {workout.completed ? 'Completed' : 'Upcoming'}
        </span>
      </div>

      <h3>{workout.name}</h3>

      <div className="workout-meta">
        <span>
          <CalendarDays size={17} />
          {workout.date}
        </span>

        <span>
          <Clock size={17} />
          {workout.duration} minutes
        </span>
      </div>

      <div className="card-actions">
        <Link
          className="btn btn-secondary"
          to={`/workouts/${workout.id}`}
        >
          View Details
        </Link>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => toggleWorkout(workout.id)}
        >
          <CheckCircle2 size={17} />
          {workout.completed ? 'Undo' : 'Complete'}
        </button>

        <button
          type="button"
          className="btn btn-danger"
          onClick={() => deleteWorkout(workout.id)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}

export default WorkoutCard;