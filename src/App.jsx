import { Routes, Route } from 'react-router-dom';

import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';

import Dashboard from './pages/Dashboard';
import Workouts from './pages/Workouts';
import WorkoutDetails from './pages/WorkoutDetails';
import Team from './pages/Team';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Register from './pages/Register';

import './App.css';

function App() {
  return (
    <div className="app">
      <Header />

      <main className="main-content">
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Dashboard />} />

            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/workouts"
              element={<Workouts />}
            />

            <Route
              path="/workouts/:workoutId"
              element={<WorkoutDetails />}
            />

            <Route path="/team" element={<Team />} />
          </Route>

          {/* Page not found */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="footer">
        <p>
          © {new Date().getFullYear()} Athlete Performance Hub.
          All rights reserved.
        </p>
      </footer>
    </div>
  );
}

export default App;