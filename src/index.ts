import { Hono } from 'hono';
import { auth } from './feature/auth/auth.handler';
import { html } from 'hono/html';

const app = new Hono();

app.route('/auth', auth);
app.get('/', (c) => {
  return c.html(html`
    <html>
      <head>
        <title>Home</title>
      </head>
      <body>
        <h1>Hello Hono</h1>
        <a href="/auth/google">Login</a>
      </body>
    </html>
  `);
});

app.get('/login/callback', (c) => {
  const error = c.req.query('error');
  const token = c.req.query('token');

  return c.html(html`
    <html>
      <head>
        <title>Login</title>
      </head>
      <body>
        <h1>Status ${token ? 'Success' : error}</h1>
      </body>
    </html>
  `);
});

export default app;
