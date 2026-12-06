/**
 * Represents an individual athlete workout.
 *
 * @typedef {Object} Workout
 * @property {string} id
 * @property {string} name
 * @property {string} type
 * @property {number} duration
 * @property {string} date
 * @property {string} exercises
 * @property {boolean} completed
 */

/**
 * Represents the information needed to create a workout.
 *
 * @typedef {Omit<Workout, 'id' | 'completed'>} NewWorkout
 */

export {};