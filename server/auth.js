import 'dotenv/config';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 64) {
  throw new Error(
    'JWT_SECRET must contain at least 64 characters.'
  );
}

const COOKIE_NAME = 'athlete_token';
const SESSION_DURATION = 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/',
};

export function createToken(user) {
  return jwt.sign(
    {
      sub: user.id,
    },
    JWT_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: '1h',
      issuer: 'athlete-performance-hub',
      audience: 'athlete-performance-hub',
    }
  );
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: SESSION_DURATION,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}

export function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    return res.status(401).json({
      message: 'Authentication required.',
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: 'athlete-performance-hub',
      audience: 'athlete-performance-hub',
    });

    if (
      typeof decoded !== 'object' ||
      typeof decoded.sub !== 'string' ||
      !decoded.sub.trim()
    ) {
      throw new Error('Invalid token payload.');
    }

    req.userId = decoded.sub;

    next();
  } catch {
    clearAuthCookie(res);

    return res.status(401).json({
      message: 'Your session is invalid or has expired.',
    });
  }
}

export function requireTrustedOrigin(req, res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];

  if (safeMethods.includes(req.method)) {
    return next();
  }

  const allowedOrigin = process.env.APP_ORIGIN;
  const requestOrigin = req.get('origin');

  if (!allowedOrigin || requestOrigin !== allowedOrigin) {
    return res.status(403).json({
      message: 'Request origin is not allowed.',
    });
  }

  next();
}

export function requireJson(req, res, next) {
  const methodsWithBody = ['POST', 'PUT', 'PATCH'];

  if (
    methodsWithBody.includes(req.method) &&
    !req.is('application/json')
  ) {
    return res.status(415).json({
      message: 'Content-Type must be application/json.',
    });
  }

  next();
}