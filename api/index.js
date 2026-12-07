import app from '../server/app.js';

export default function handler(req, res) {
  const route = req.query?.route;

  if (typeof route === 'string') {
    req.url = `/api/${route}`;
  }

  return app(req, res);
}