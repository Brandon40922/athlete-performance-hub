// @vitest-environment node

import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
  } from 'vitest';
  
  import request from 'supertest';
  import jwt from 'jsonwebtoken';
  import bcrypt from 'bcryptjs';
  
  const { mockSql, testSecret } = vi.hoisted(() => {
    const secret = 'test-secret-'.repeat(10);
  
    process.env.JWT_SECRET = secret;
    process.env.APP_ORIGIN = 'http://localhost:5173';
    process.env.NODE_ENV = 'test';
  
    return {
      mockSql: vi.fn(),
      testSecret: secret,
    };
  });
  
  vi.mock('../../server/db.js', () => ({
    sql: mockSql,
  }));
  
  import app from '../../server/app.js';
  
  const ORIGIN = 'http://localhost:5173';
  
  const testUser = {
    id: '12345678-1234-1234-1234-123456789012',
    name: 'Test Athlete',
    email: 'athlete@example.com',
  };
  
  const credentials = {
    email: testUser.email,
    password: 'TestPassword123!',
  };
  
  function createTestToken(options = {}) {
    return jwt.sign(
      { sub: testUser.id },
      testSecret,
      {
        algorithm: 'HS256',
        expiresIn: '1h',
        issuer: 'athlete-performance-hub',
        audience: 'athlete-performance-hub',
        ...options,
      }
    );
  }
  
  describe('Authentication API', () => {
    beforeEach(() => {
      mockSql.mockReset();
    });
  
    it('returns a successful health check', async () => {
      const response = await request(app)
        .get('/api/health');
  
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
    });
  
    it('registers a valid user', async () => {
      mockSql
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([testUser]);
  
      const response = await request(app)
        .post('/api/auth/register')
        .set('Origin', ORIGIN)
        .send({
          name: testUser.name,
          ...credentials,
        });
  
      expect(response.status).toBe(201);
      expect(response.body.user).toEqual(testUser);
  
      expect(response.headers['set-cookie'][0])
        .toContain('HttpOnly');
  
      expect(response.headers['set-cookie'][0])
        .toContain('SameSite=Strict');
  
      const passwordHash = mockSql.mock.calls[1][3];
  
      expect(passwordHash).not.toBe(credentials.password);
  
      expect(
        await bcrypt.compare(
          credentials.password,
          passwordHash
        )
      ).toBe(true);
    });
  
    it('rejects duplicate email addresses', async () => {
      mockSql.mockResolvedValueOnce([
        { id: testUser.id },
      ]);
  
      const response = await request(app)
        .post('/api/auth/register')
        .set('Origin', ORIGIN)
        .send({
          name: testUser.name,
          ...credentials,
        });
  
      expect(response.status).toBe(409);
    });
  
    it('rejects invalid registration information', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .set('Origin', ORIGIN)
        .send({
          name: '',
          email: 'invalid',
          password: '123',
        });
  
      expect(response.status).toBe(400);
      expect(mockSql).not.toHaveBeenCalled();
    });
  
    it('rejects weak passwords', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .set('Origin', ORIGIN)
        .send({
          name: testUser.name,
          email: testUser.email,
          password: '123',
        });
  
      expect(response.status).toBe(400);
    });
  
    it('logs in a valid user', async () => {
      const passwordHash = await bcrypt.hash(
        credentials.password,
        4
      );
  
      mockSql.mockResolvedValueOnce([
        {
          ...testUser,
          password_hash: passwordHash,
        },
      ]);
  
      const response = await request(app)
        .post('/api/auth/login')
        .set('Origin', ORIGIN)
        .send(credentials);
  
      expect(response.status).toBe(200);
      expect(response.body.user).toEqual(testUser);
  
      expect(response.body.user)
        .not.toHaveProperty('password_hash');
  
      expect(response.headers['set-cookie'][0])
        .toContain('athlete_token=');
    });
  
    it('rejects incorrect passwords', async () => {
      const passwordHash = await bcrypt.hash(
        credentials.password,
        4
      );
  
      mockSql.mockResolvedValueOnce([
        {
          ...testUser,
          password_hash: passwordHash,
        },
      ]);
  
      const response = await request(app)
        .post('/api/auth/login')
        .set('Origin', ORIGIN)
        .send({
          email: testUser.email,
          password: 'IncorrectPassword123!',
        });
  
      expect(response.status).toBe(401);
    });
  
    it('rejects unknown users', async () => {
      mockSql.mockResolvedValueOnce([]);
  
      const response = await request(app)
        .post('/api/auth/login')
        .set('Origin', ORIGIN)
        .send(credentials);
  
      expect(response.status).toBe(401);
    });
  
    it('blocks unauthenticated protected requests', async () => {
      const response = await request(app)
        .get('/api/protected');
  
      expect(response.status).toBe(401);
    });
  
    it('allows authenticated protected requests', async () => {
      const token = createTestToken();
  
      const response = await request(app)
        .get('/api/protected')
        .set('Cookie', `athlete_token=${token}`);
  
      expect(response.status).toBe(200);
      expect(response.body.userId).toBe(testUser.id);
    });
  
    it('rejects invalid JWTs', async () => {
      const response = await request(app)
        .get('/api/protected')
        .set('Cookie', 'athlete_token=invalid-token');
  
      expect(response.status).toBe(401);
    });
  
    it('rejects expired JWTs', async () => {
      const token = createTestToken({
        expiresIn: -10,
      });
  
      const response = await request(app)
        .get('/api/protected')
        .set('Cookie', `athlete_token=${token}`);
  
      expect(response.status).toBe(401);
    });
  
    it('rejects JWTs signed with another secret', async () => {
      const token = jwt.sign(
        { sub: testUser.id },
        'incorrect-secret',
        {
          algorithm: 'HS256',
          expiresIn: '1h',
          issuer: 'athlete-performance-hub',
          audience: 'athlete-performance-hub',
        }
      );
  
      const response = await request(app)
        .get('/api/protected')
        .set('Cookie', `athlete_token=${token}`);
  
      expect(response.status).toBe(401);
    });
  
    it('retrieves the authenticated user', async () => {
      mockSql.mockResolvedValueOnce([testUser]);
  
      const token = createTestToken();
  
      const response = await request(app)
        .get('/api/auth/me')
        .set('Cookie', `athlete_token=${token}`);
  
      expect(response.status).toBe(200);
      expect(response.body.user).toEqual(testUser);
    });
  
    it('clears the authentication cookie on logout', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .set('Origin', ORIGIN)
        .set(
          'Cookie',
          `athlete_token=${createTestToken()}`
        );
  
      expect(response.status).toBe(200);
  
      expect(response.headers['set-cookie'][0])
        .toContain('athlete_token=;');
    });
  
    it('blocks requests from untrusted origins', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .set('Origin', 'https://untrusted.example')
        .send(credentials);
  
      expect(response.status).toBe(403);
      expect(mockSql).not.toHaveBeenCalled();
    });
  
    it('blocks requests without an Origin header', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send(credentials);
  
      expect(response.status).toBe(403);
    });
  
    it('rejects unsupported content types', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .set('Origin', ORIGIN)
        .set('Content-Type', 'text/plain')
        .send('invalid request');
  
      expect(response.status).toBe(415);
    });
  
    it('handles database failures safely', async () => {
      mockSql.mockRejectedValueOnce(
        new Error('Database unavailable')
      );
  
      const response = await request(app)
        .post('/api/auth/login')
        .set('Origin', ORIGIN)
        .send(credentials);
  
      expect(response.status).toBe(500);
  
      expect(response.body.message)
        .toBe('Unable to log in.');
    });
  
    it('returns 404 for unknown API endpoints', async () => {
      const response = await request(app)
        .get('/api/unknown');
  
      expect(response.status).toBe(404);
    });
  });