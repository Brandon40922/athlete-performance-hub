
# Athlete Performance Hub

## Project Overview

Athlete Performance Hub is a responsive full-stack web application designed to help athletes manage their workouts, track training progress, view live weather conditions, and access team information.

The application was developed as a final project for Application Development II at Newberry College. It demonstrates modern React development, component-based architecture, state management, external API integration, JWT authentication, database integration, automated testing, and secure cloud deployment.

## Developer

- Brandon Pontoon
- Computer Science
- Newberry College
- Application Development II

## Project Links

- Live Application: https://athlete-performance-hub-one.vercel.app
- GitHub Repository: https://github.com/Brandon40922/athlete-performance-hub

## Features

### Athlete Dashboard

- Overview of athletic training activity
- Workout completion statistics
- Live weather information
- Quick access to workout management

### Workout Management

- Create new workouts
- View individual workout details
- Mark workouts as completed
- Undo workout completion
- Delete workouts
- Filter upcoming and completed workouts
- Validate workout form submissions
- Preserve workouts using localStorage
- Separate workout storage for individual accounts

### User Authentication

- User registration
- User login
- User logout
- PostgreSQL-backed user accounts
- JWT-based authentication
- Password hashing using bcrypt
- HTTP-only authentication cookies
- Session restoration after refreshing
- Protected frontend routes
- Protected backend API endpoints
- Authenticated user information in the navigation header

### Team Overview

- Sample team information
- Dedicated team page
- Responsive presentation of team information

### Responsive Design

- Desktop, tablet, and mobile support
- Responsive navigation menu
- Flexible layouts
- Accessible form labels
- Loading and error states

## Technology Stack

### Frontend

- React
- JavaScript
- Vite
- React Router
- Context API
- CSS
- Lucide React

### Backend

- Node.js
- Express.js
- Neon PostgreSQL
- JSON Web Tokens (JWT)
- bcryptjs
- Cookie Parser
- Helmet
- Express Rate Limit

### Testing and Development

- Vitest
- React Testing Library
- Supertest
- JSDoc
- TypeScript type checking
- V8 Code Coverage
- Git
- GitHub

### Deployment

- Vercel
- Neon PostgreSQL

## Application Routes

| Route | Description | Access |
|---|---|---|
| / | Athlete dashboard | Protected |
| /dashboard | Athlete dashboard | Protected |
| /workouts | Workout management | Protected |
| /workouts/:workoutId | Individual workout details | Protected |
| /team | Team overview | Protected |
| /login | User login | Public |
| /register | User registration | Public |
| * | Page not found | Public |

## Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Backend health check |
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Authenticate an existing user |
| GET | /api/auth/me | Retrieve authenticated user |
| POST | /api/auth/logout | Clear authentication cookie |
| GET | /api/protected | Verify authenticated API access |

## Project Structure

```text
athlete-performance-hub/
├── api/
│   └── index.js
├── server/
│   ├── app.js
│   ├── auth.js
│   ├── db.js
│   └── index.js
├── screenshots/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── WeatherCard.jsx
│   │   └── WorkoutCard.jsx
│   ├── contexts/
│   │   ├── AuthContext.jsx
│   │   └── WorkoutContext.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Workouts.jsx
│   │   ├── WorkoutDetails.jsx
│   │   ├── Team.jsx
│   │   └── NotFound.jsx
│   ├── services/
│   │   ├── authService.js
│   │   └── weatherService.js
│   ├── tests/
│   ├── types/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── jsconfig.json
├── package.json
├── README.md
├── vercel.json
└── vite.config.js
```

## Installation and Local Development

### Prerequisites

- Node.js compatible with the installed Vite version
- npm
- Git
- Neon PostgreSQL database

### Clone the Repository

```bash
git clone https://github.com/Brandon40922/athlete-performance-hub.git
cd athlete-performance-hub
```

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Create a local environment file:

```bash
cp .env.example .env
```

Configure the following variables:

```env
DATABASE_URL=your_neon_connection_string
JWT_SECRET=your_secure_jwt_secret
PORT=3001
APP_ORIGIN=http://localhost:5173
NODE_ENV=development
```

Generate a secure JWT secret:

```bash
openssl rand -hex 64
```

Actual environment variables must never be committed to GitHub.

### Configure the Database

Create a PostgreSQL database using Neon and execute the following SQL statement:

```sql
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(254) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### Start the Application

```bash
npm run dev:full
```

The frontend runs at:

http://localhost:5173

The backend runs at:

http://localhost:3001

Vite proxies API requests to the local Express server.

## External API Integration

Athlete Performance Hub integrates the Open-Meteo Weather API to retrieve live weather conditions for Newberry, South Carolina.

API documentation:

https://open-meteo.com/

The application displays:

- Current temperature
- Humidity
- Wind speed

The weather service includes response validation, loading indicators, network error handling, and fallback error messages.

The Open-Meteo integration does not require an API key.

## State Management

The application uses React Context API and React hooks to manage shared application state.

### WorkoutContext

WorkoutContext manages:

- Workout creation
- Workout deletion
- Workout completion
- Workout filtering data
- LocalStorage persistence
- Account-specific workout storage

Each authenticated user receives a separate localStorage key based on their unique user ID.

### AuthContext

AuthContext manages:

- Authenticated user information
- Registration
- Login
- Logout
- Authentication loading states
- Session restoration
- Authentication errors

Authentication tokens are not stored in localStorage.

## Authentication and Security

### JWT Authentication

The backend generates signed JSON Web Tokens after successful registration or login.

Tokens use the HS256 signing algorithm and expire after one hour. The backend verifies token signatures, expiration, issuer, audience, and subject before allowing access to protected endpoints.

### Secure Cookie Storage

JWTs are stored in HTTP-only cookies.

Cookie security settings include:

- HttpOnly
- Secure in production
- SameSite=Strict
- One-hour expiration

This prevents client-side JavaScript from directly reading the authentication token.

### Password Security

Passwords are hashed using bcrypt with 12 salt rounds before being stored in PostgreSQL.

Plaintext passwords are not stored in the database or returned in API responses.

### Cross-Site Scripting Protection

The application uses React's default text escaping, input validation, and Helmet security headers to reduce cross-site scripting risks.

### Cross-Site Request Forgery Protection

The backend validates the Origin header for state-changing API requests.

SameSite authentication cookies provide additional CSRF protection.

Requests from untrusted origins are rejected with a 403 Forbidden response.

### SQL Injection Protection

Database operations use parameterized SQL queries through the Neon PostgreSQL client.

### Rate Limiting

Authentication endpoints use an Express rate limiter to restrict repeated authentication attempts.

### Additional Security Measures

- Request body size limits
- JSON content-type validation
- Server-side input validation
- Protected API endpoints
- Environment variable protection
- Generic login error messages
- Disabled API response caching
- HTTPS production deployment

## Automated Testing

The application uses Vitest, React Testing Library, and Supertest to test frontend components, state management, API services, and backend authentication.

The expanded test suite includes the following test cases:

| Test Category | Test Cases |
|---|---:|
| Original MVP functionality | 12 |
| Weather API and error handling | 7 |
| LocalStorage persistence | 8 |
| Workout form validation | 12 |
| Account-specific workout isolation | 6 |
| Authentication API | 20 |
| Authentication service | 7 |
| Authentication context | 7 |
| Protected routes | 4 |
| Total | 83 |

### Run Automated Tests

```bash
npm test
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

### Generate Test Coverage

```bash
npm run test:coverage
```

### Run Type Checking

```bash
npm run typecheck
```

### Build the Application

```bash
npm run build
```

### Check Dependency Security

```bash
npm audit
```

Backend authentication tests use a mocked database to avoid modifying real user accounts.

## Instructor Feedback and Improvements

The final application incorporates improvements identified during the MVP evaluation.

| Instructor Feedback | Implementation |
|---|---|
| Improve component prop typing | Added JSDoc types and TypeScript checking |
| Test API failure scenarios | Added weather service and component error tests |
| Test localStorage persistence | Added persistence and invalid-data tests |
| Test workout form submissions | Added submission and validation tests |
| Include actual screenshots | Added application screenshots to the README |
| Expand application functionality | Added full-stack authentication and protected routes |

The final project expands the original MVP by introducing persistent user accounts, secure authentication, additional security controls, and a substantially larger automated test suite.

## Production Deployment

The application is deployed using Vercel.

The React frontend and Express backend operate under the same production domain.

Neon PostgreSQL provides persistent storage for user accounts.

Production environment variables are configured through the Vercel dashboard.

The Vercel configuration supports:

- React production builds
- Express API functions
- Client-side React Router navigation
- Installation of required build dependencies
- HTTPS deployment

### Production Verification

The following production API checks were completed successfully:

| Check | Result |
|---|---|
| API health check | 200 OK |
| Unauthorized protected endpoint request | 401 Unauthorized |
| Untrusted request origin | 403 Forbidden |

Live application:

https://athlete-performance-hub-one.vercel.app

## Screenshots

### Login Page

![Login Page](screenshots/login.png)

### Registration Page

![Registration Page](screenshots/register.png)

### Athlete Dashboard

![Athlete Dashboard](screenshots/dashboard.png)

### Workout Management

![Workout Management](screenshots/workouts.png)

### Workout Creation Form

![Workout Creation Form](screenshots/workout-form.png)

### Team Overview

![Team Overview](screenshots/team.png)

### Mobile Responsive Design

![Mobile Responsive Design](screenshots/mobile.png)

### Automated Test Results

![Automated Test Results](screenshots/tests.png)

## Current Limitations

- Workout data is stored locally in the browser rather than in PostgreSQL.
- Account-specific localStorage prevents accidental sharing through the application interface but is not a secure data authorization boundary.
- Workout data does not synchronize across devices.
- Team information uses sample data.
- JWT logout clears the browser cookie but does not revoke previously copied tokens before expiration.
- In-memory rate limiting may not be consistent across multiple serverless instances.
- Weather information currently uses a fixed location.

## Future Improvements

- Store workout information in PostgreSQL
- Implement server-side workout authorization
- Add coach and athlete roles
- Add performance analytics and progress charts
- Integrate personalized weather locations
- Implement password recovery
- Add server-side session revocation
- Implement distributed rate limiting
- Add team communication and scheduling features

## Conclusion

Athlete Performance Hub demonstrates the development of a full-stack React application that combines practical athletic training features with modern web development practices.

The final project builds upon the original MVP through instructor feedback, secure user authentication, database integration, expanded automated testing, responsive design, and production deployment.

This project demonstrates my ability to design, develop, test, secure, and deploy a functional web application.

## Author

Brandon Pontoon

Computer Science Student

Newberry College

GitHub: https://github.com/Brandon40922
