import 'dotenv/config';
import express from 'express';
import bcrypt from 'bcryptjs';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import { sql } from './db.js';

import {
  createToken,
  setAuthCookie,
  clearAuthCookie,
  requireAuth,
  requireTrustedOrigin,
  requireJson,
} from './auth.js';

const app = express();

// ========================================
// Security Middleware
// ========================================

app.disable('x-powered-by');

app.use(helmet());
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.use('/api', requireTrustedOrigin);

// ========================================
// Authentication Rate Limiting
// ========================================

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many attempts. Please try again later.',
  },
});

// ========================================
// Helper Functions
// ========================================

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}

function isValidEmail(email) {
  return (
    typeof email === 'string' &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  );
}

function isValidPassword(password) {
  return (
    typeof password === 'string' &&
    password.length >= 8 &&
    Buffer.byteLength(password, 'utf8') <= 72
  );
}

// ========================================
// API Health Check
// ========================================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    application: 'Athlete Performance Hub',
  });
});

// ========================================
// User Registration
// ========================================

app.post(
  '/api/auth/register',
  authLimiter,
  requireJson,
  async (req, res) => {
    try {
      const { name, email, password } = req.body ?? {};

      if (
        typeof name !== 'string' ||
        !name.trim() ||
        name.trim().length > 100
      ) {
        return res.status(400).json({
          message: 'Please enter a valid name.',
        });
      }

      if (!isValidEmail(email)) {
        return res.status(400).json({
          message: 'Please enter a valid email address.',
        });
      }

      if (!isValidPassword(password)) {
        return res.status(400).json({
          message:
            'Password must contain at least 8 characters and no more than 72 UTF-8 bytes.',
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const existingUsers = await sql`
        SELECT id
        FROM users
        WHERE email = ${normalizedEmail}
      `;

      if (existingUsers.length > 0) {
        return res.status(409).json({
          message: 'An account with this email already exists.',
        });
      }

      const passwordHash = await bcrypt.hash(password, 12);

      const users = await sql`
        INSERT INTO users (name, email, password_hash)
        VALUES (
          ${name.trim()},
          ${normalizedEmail},
          ${passwordHash}
        )
        RETURNING id, name, email
      `;

      const user = users[0];
      const token = createToken(user);

      setAuthCookie(res, token);

      return res.status(201).json({
        message: 'Account created successfully.',
        user: publicUser(user),
      });
    } catch (error) {
      if (error.code === '23505') {
        return res.status(409).json({
          message: 'An account with this email already exists.',
        });
      }

      console.error('Registration failed.');

      return res.status(500).json({
        message: 'Unable to create account.',
      });
    }
  }
);

// ========================================
// User Login
// ========================================

app.post(
  '/api/auth/login',
  authLimiter,
  requireJson,
  async (req, res) => {
    try {
      const { email, password } = req.body ?? {};

      if (!isValidEmail(email) || !isValidPassword(password)) {
        return res.status(401).json({
          message: 'Invalid email or password.',
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const users = await sql`
        SELECT id, name, email, password_hash
        FROM users
        WHERE email = ${normalizedEmail}
      `;

      const user = users[0];

      if (!user) {
        return res.status(401).json({
          message: 'Invalid email or password.',
        });
      }

      const passwordMatches = await bcrypt.compare(
        password,
        user.password_hash
      );

      if (!passwordMatches) {
        return res.status(401).json({
          message: 'Invalid email or password.',
        });
      }

      const token = createToken(user);

      setAuthCookie(res, token);

      return res.json({
        message: 'Login successful.',
        user: publicUser(user),
      });
    } catch {
      console.error('Login failed.');

      return res.status(500).json({
        message: 'Unable to log in.',
      });
    }
  }
);

// ========================================
// Get Current Authenticated User
// ========================================

app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const users = await sql`
      SELECT id, name, email
      FROM users
      WHERE id = ${req.userId}
    `;

    if (users.length === 0) {
      clearAuthCookie(res);

      return res.status(401).json({
        message: 'User account not found.',
      });
    }

    return res.json({
      user: publicUser(users[0]),
    });
  } catch {
    return res.status(500).json({
      message: 'Unable to retrieve user information.',
    });
  }
});

// ========================================
// User Logout
// ========================================

app.post('/api/auth/logout', (req, res) => {
  clearAuthCookie(res);

  return res.json({
    message: 'Logout successful.',
  });
});

// ========================================
// Protected API Endpoint
// ========================================

app.get('/api/protected', requireAuth, (req, res) => {
  res.json({
    message: 'You have accessed a protected endpoint.',
    userId: req.userId,
  });
});

// ========================================
// Unknown API Routes
// ========================================

app.use('/api', (req, res) => {
  res.status(404).json({
    message: 'API endpoint not found.',
  });
});

// ========================================
// Global Error Handler
// ========================================

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      message: 'Invalid JSON request.',
    });
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({
      message: 'Request is too large.',
    });
  }

  console.error('Unexpected server error.');

  return res.status(500).json({
    message: 'An unexpected server error occurred.',
  });
});

export default app;