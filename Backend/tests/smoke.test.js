import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';

let server;
let baseUrl;
const fakeUuid = '00000000-0000-4000-8000-000000000000';

test.before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/health responde 200 con headers de seguridad y sin rate limit', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
  assert.equal(res.headers.get('x-powered-by'), null);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('ratelimit-limit'), null);
});

test('CORS bloquea orígenes fuera de la lista blanca con 403', async () => {
  const res = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'https://evil.example' },
  });
  assert.equal(res.status, 403);
  assert.deepEqual(await res.json(), { error: 'Origen no permitido por CORS' });
});

test('JSON malformado y ruta inexistente devuelven 400 y 404 limpios', async () => {
  const badJson = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{invalido',
  });
  assert.equal(badJson.status, 400);
  assert.deepEqual(await badJson.json(), { error: 'JSON inválido en el cuerpo de la petición' });

  const notFound = await fetch(`${baseUrl}/api/no-existe`);
  assert.equal(notFound.status, 404);
  assert.deepEqual(await notFound.json(), { error: 'Ruta no encontrada' });
});

test('Lecturas públicas responden 200 sin exponer borradores ni vistas', async () => {
  for (const path of ['/api/tecnologia', '/api/educacion', '/api/experiencia', '/api/habilidad']) {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, 200, `${path} devolvió ${res.status}`);
    assert.ok(res.headers.get('ratelimit-limit'), `${path} debe incluir RateLimit-Limit`);
    assert.ok(Array.isArray(await res.json()));
  }

  const proyRes = await fetch(`${baseUrl}/api/proyecto`);
  assert.equal(proyRes.status, 200);
  const proyectos = await proyRes.json();
  assert.ok(Array.isArray(proyectos));
  for (const p of proyectos) {
    assert.equal(p.estado, 'publicado');
    assert.equal('vistas' in p, false);
  }
});

test('Rutas protegidas sin token devuelven 401', async () => {
  const endpoints = [
    ['PUT', '/api/perfil'],
    ['POST', '/api/tecnologia'],
    ['POST', '/api/educacion'],
    ['POST', '/api/experiencia'],
    ['POST', '/api/habilidad'],
    ['GET', '/api/proyecto/admin'],
    ['GET', `/api/proyecto/admin/${fakeUuid}`],
    ['POST', '/api/proyecto'],
    ['GET', '/api/mensaje'],
    ['PATCH', `/api/mensaje/${fakeUuid}`],
  ];

  for (const [method, path] of endpoints) {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      ...(method === 'GET' ? {} : { body: '{}' }),
    });
    assert.equal(res.status, 401, `${method} ${path} devolvió ${res.status}`);
  }
});

test('POST /api/mensaje rechaza HTML con 400 y acepta honeypot con 201 sin guardar', async () => {
  const htmlRes = await fetch(`${baseUrl}/api/mensaje`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nombre: 'Prueba',
      email: 'prueba@ejemplo.com',
      mensaje: '<script>alert(1)</script> texto largo',
    }),
  });
  assert.equal(htmlRes.status, 400);

  const honeypotRes = await fetch(`${baseUrl}/api/mensaje`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nombre: 'Bot Prueba',
      email: 'bot@ejemplo.com',
      mensaje: 'Mensaje automatizado que activa el campo oculto.',
      website: 'https://spam.ejemplo.com',
    }),
  });
  assert.equal(honeypotRes.status, 201);
  assert.deepEqual(await honeypotRes.json(), { message: 'Mensaje enviado correctamente' });
});
