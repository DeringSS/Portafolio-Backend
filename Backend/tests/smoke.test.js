import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';
import { env } from '../src/config/env.js';
import { supabase } from '../src/config/supabaseClient.js';
import {
  BUCKET_IMAGES,
  BUCKET_CV,
  extractStoragePath,
  cleanupStorageUrls,
  cleanupReplacedUrl,
} from '../src/services/upload.services.js';
import { escapeHtml, notifyNewContactMessage } from '../src/services/notification.services.js';
import { validateImageFile, validatePdfFile } from '../src/utils/fileValidation.js';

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
    ['GET', '/api/auth/me'],
    ['GET', '/api/admin/resumen'],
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
    ['GET', '/api/cv'],
    ['POST', '/api/cv'],
    ['PATCH', `/api/cv/${fakeUuid}/activar`],
    ['DELETE', `/api/cv/${fakeUuid}`],
    ['POST', '/api/upload/imagen'],
    ['POST', '/api/upload/cv'],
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

test('Endpoints nuevos: ?categoria=ciberseguridad y GET /api/cv/activo', async () => {
  for (const path of [
    '/api/tecnologia?categoria=ciberseguridad',
    '/api/habilidad?categoria=ciberseguridad',
  ]) {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, 200, `${path} devolvió ${res.status}`);
    assert.ok(Array.isArray(await res.json()));
  }

  const cvRes = await fetch(`${baseUrl}/api/cv/activo`);
  assert.ok([200, 404].includes(cvRes.status), `GET /api/cv/activo devolvió ${cvRes.status}`);
});

test('Filtros por tipo y nuevas áreas en tecnologia y habilidad', async () => {
  for (const path of [
    '/api/tecnologia?tipo=lenguaje',
    '/api/habilidad?tipo=lenguaje',
    '/api/habilidad?categoria=ia&tipo=framework',
    '/api/tecnologia?categoria=movil&tipo=plataforma',
    '/api/habilidad?categoria=fullstack',
    '/api/tecnologia?categoria=fullstack',
  ]) {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, 200, `${path} devolvió ${res.status}`);
    assert.ok(Array.isArray(await res.json()));
  }

  for (const invalidPath of ['/api/tecnologia?tipo=invalido', '/api/habilidad?tipo=invalido']) {
    const res = await fetch(`${baseUrl}${invalidPath}`);
    assert.equal(res.status, 400, `${invalidPath} devolvió ${res.status}`);
  }
});

test('Categorías Laboral/Freelance/Universidad, diseno_3d y estados educativos funcionan vía API', async () => {
  const proyUniRes = await fetch(`${baseUrl}/api/proyecto?categoria=Universidad`);
  assert.equal(proyUniRes.status, 200);
  const proyUni = await proyUniRes.json();
  assert.equal(proyUni.length, 2);

  const proyFreeRes = await fetch(`${baseUrl}/api/proyecto?categoria=Freelance`);
  assert.equal(proyFreeRes.status, 200);
  const proyFree = await proyFreeRes.json();
  assert.equal(proyFree.length, 1);

  const proyLabRes = await fetch(`${baseUrl}/api/proyecto?categoria=Laboral`);
  assert.equal(proyLabRes.status, 200);
  assert.deepEqual(await proyLabRes.json(), []);

  const proyInvRes = await fetch(`${baseUrl}/api/proyecto?categoria=Invalida`);
  assert.equal(proyInvRes.status, 400);

  const expUniRes = await fetch(`${baseUrl}/api/experiencia?tipo=universidad`);
  assert.equal(expUniRes.status, 200);
  assert.equal((await expUniRes.json()).length, 2);

  const expFreeRes = await fetch(`${baseUrl}/api/experiencia?tipo=freelance`);
  assert.equal(expFreeRes.status, 200);
  assert.equal((await expFreeRes.json()).length, 1);

  const expLabRes = await fetch(`${baseUrl}/api/experiencia?tipo=laboral`);
  assert.equal(expLabRes.status, 200);
  assert.deepEqual(await expLabRes.json(), []);

  const expOldRes = await fetch(`${baseUrl}/api/experiencia?tipo=personal`);
  assert.equal(expOldRes.status, 400);

  const hab3dRes = await fetch(`${baseUrl}/api/habilidad?categoria=diseno_3d`);
  assert.equal(hab3dRes.status, 200);
  const hab3d = await hab3dRes.json();
  assert.equal(hab3d.length, 1);
  assert.equal(hab3d[0].nombre, 'Blender');
  assert.equal(hab3d[0].nivel, null);
  assert.equal(hab3d[0].anos_uso, null);

  const eduRes = await fetch(`${baseUrl}/api/educacion`);
  assert.equal(eduRes.status, 200);
  const edu = await eduRes.json();
  assert.equal(edu.length, 4);
  assert.deepEqual(
    edu.map((item) => item.estado),
    ['obtenido', 'obtenido', 'pendiente_titulacion', 'en_curso']
  );
});

test('RLS anónimo bloquea escritura en cv y en buckets de Storage', async () => {
  const { error: cvInsertErr } = await supabase
    .from('cv')
    .insert({ archivo_url: 'https://ejemplo.com/no-autorizado.pdf', activo: false });
  assert.ok(cvInsertErr, 'anon no debe poder insertar en cv');

  const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const { error: imgUploadErr } = await supabase.storage
    .from('portfolio-images')
    .upload('test/no-autorizado.png', pngHeader, { contentType: 'image/png' });
  assert.ok(imgUploadErr, 'anon no debe poder subir imágenes a portfolio-images');

  const { error: pdfUploadErr } = await supabase.storage
    .from('portfolio-cv')
    .upload('test/no-autorizado.pdf', Buffer.from('%PDF-1.4\n'), {
      contentType: 'application/pdf',
    });
  assert.ok(pdfUploadErr, 'anon no debe poder subir PDFs a portfolio-cv');
});

test('Validación de archivos rechaza MIME falso o SVG y acepta firmas válidas', () => {
  const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
  assert.deepEqual(
    validateImageFile({ buffer: validPng, mimetype: 'image/png', size: validPng.length }),
    { contentType: 'image/png', extension: 'png' }
  );

  const svgSpoof = Buffer.from('<svg onload="alert(1)"></svg>');
  assert.throws(
    () => validateImageFile({ buffer: svgSpoof, mimetype: 'image/png', size: svgSpoof.length }),
    { status: 400 }
  );
  assert.throws(
    () => validateImageFile({ buffer: svgSpoof, mimetype: 'image/svg+xml', size: svgSpoof.length }),
    { status: 400 }
  );

  const validPdf = Buffer.from('%PDF-1.7\n');
  assert.deepEqual(
    validatePdfFile({ buffer: validPdf, mimetype: 'application/pdf', size: validPdf.length }),
    { contentType: 'application/pdf', extension: 'pdf' }
  );

  const fakePdf = Buffer.from('NOT_A_PDF');
  assert.throws(
    () => validatePdfFile({ buffer: fakePdf, mimetype: 'application/pdf', size: fakePdf.length }),
    { status: 400 }
  );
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

test('RLS anónimo bloquea escritura en todas las tablas núcleo y lectura de datos privados', async () => {
  const intentosEscritura = [
    ['perfil', { nombre: 'Atacante', rol_titulo: 'X' }],
    ['tecnologia', { nombre: 'FakeTechTest', categoria: 'otros' }],
    ['educacion_certificacion', { tipo: 'educacion', institucion: 'X', titulo: 'Y' }],
    [
      'experiencia',
      { empresa_o_proyecto: 'X', rol: 'Y', tipo: 'laboral', fecha_inicio: '2025-01-01' },
    ],
    ['habilidad', { nombre: 'FakeSkill', categoria: 'otros' }],
    [
      'proyecto',
      {
        slug: 'fake-no-admin',
        categoria: 'X',
        titulo: 'Fake',
        descripcion_corta: 'No debe insertarse',
      },
    ],
    ['proyecto_imagen', { proyecto_id: fakeUuid, url: 'https://ejemplo.com/a.png' }],
    ['proyecto_tecnologia', { proyecto_id: fakeUuid, tecnologia_id: fakeUuid }],
    ['experiencia_tecnologia', { experiencia_id: fakeUuid, tecnologia_id: fakeUuid }],
    ['usuarios', { id: fakeUuid, nombre: 'FakeAdmin', rol: 'admin' }],
  ];

  for (const [tabla, row] of intentosEscritura) {
    const { error } = await supabase.from(tabla).insert(row);
    assert.ok(error, `anon no debe poder insertar en ${tabla}`);
  }

  const { data: mensajesAnon, error: errMsgs } = await supabase
    .from('mensaje_contacto')
    .select('id');
  assert.equal(errMsgs?.code, '42501', 'anon no debe tener permiso SELECT en mensaje_contacto');
  assert.equal(mensajesAnon, null, 'anon no debe recibir mensajes privados');

  const { data: borradoresAnon, error: errBorr } = await supabase
    .from('proyecto')
    .select('id')
    .eq('estado', 'borrador');
  assert.equal(errBorr, null);
  assert.deepEqual(borradoresAnon, [], 'anon no debe leer proyectos en borrador');
});

test('Token JWT forjado o inválido es rechazado con 401 en rutas admin', async () => {
  const fakeHeaders = {
    Authorization: 'Bearer header.payload.signature',
    'Content-Type': 'application/json',
  };

  for (const [method, path] of [
    ['GET', '/api/auth/me'],
    ['GET', '/api/admin/resumen'],
    ['GET', '/api/mensaje'],
    ['GET', '/api/proyecto/admin'],
    ['POST', '/api/cv'],
    ['POST', '/api/upload/imagen'],
  ]) {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: fakeHeaders,
      ...(method === 'GET' ? {} : { body: '{}' }),
    });
    assert.equal(res.status, 401, `${method} ${path} con token falso devolvió ${res.status}`);
  }
});

test('Limpieza automática de Storage valida origen, bucket y rutas antes de eliminar', async () => {
  const origin = new URL(env.supabaseUrl).origin;
  const imgUrl1 = `${origin}/storage/v1/object/public/${BUCKET_IMAGES}/tecnologia/abc-123.png`;
  const imgUrl2 = `${origin}/storage/v1/object/public/${BUCKET_IMAGES}/proyecto/mi%20foto.webp?v=1`;
  const cvUrl = `${origin}/storage/v1/object/public/${BUCKET_CV}/cv/hoja.pdf`;

  assert.equal(extractStoragePath(imgUrl1, BUCKET_IMAGES), 'tecnologia/abc-123.png');
  assert.equal(extractStoragePath(imgUrl2, BUCKET_IMAGES), 'proyecto/mi foto.webp');
  assert.equal(extractStoragePath(cvUrl, BUCKET_CV), 'cv/hoja.pdf');

  assert.equal(extractStoragePath(imgUrl1, BUCKET_CV), null);
  assert.equal(extractStoragePath('https://cdn.ejemplo.com/storage/v1/object/public/portfolio-images/a.png', BUCKET_IMAGES), null);
  assert.equal(extractStoragePath(`${origin}/storage/v1/object/public/${BUCKET_IMAGES}/tecnologia/../secret.png`, BUCKET_IMAGES), null);
  assert.equal(extractStoragePath(`${origin}/storage/v1/object/public/${BUCKET_IMAGES}/tecnologia/%2e%2e/secret.png`, BUCKET_IMAGES), null);
  assert.equal(extractStoragePath('', BUCKET_IMAGES), null);
  assert.equal(extractStoragePath(null, BUCKET_IMAGES), null);

  const removedCalls = [];
  const fakeClient = {
    storage: {
      from(bucket) {
        return {
          async remove(paths) {
            removedCalls.push({ bucket, paths });
            return { data: paths, error: null };
          },
        };
      },
    },
  };

  const deleted = await cleanupStorageUrls(fakeClient, BUCKET_IMAGES, [
    imgUrl1,
    imgUrl1,
    imgUrl2,
    'https://external.example.com/logo.png',
    null,
  ]);
  assert.deepEqual(deleted, ['tecnologia/abc-123.png', 'proyecto/mi foto.webp']);
  assert.deepEqual(removedCalls, [
    {
      bucket: BUCKET_IMAGES,
      paths: ['tecnologia/abc-123.png', 'proyecto/mi foto.webp'],
    },
  ]);

  const skippedSame = await cleanupReplacedUrl(fakeClient, BUCKET_IMAGES, imgUrl1, imgUrl1);
  assert.deepEqual(skippedSame, []);
  assert.equal(removedCalls.length, 1);

  const cleared = await cleanupReplacedUrl(fakeClient, BUCKET_IMAGES, imgUrl1, null);
  assert.deepEqual(cleared, ['tecnologia/abc-123.png']);
  assert.equal(removedCalls.length, 2);

  const failingClient = {
    storage: {
      from() {
        return {
          async remove() {
            return { data: null, error: new Error('Storage temporalmente no disponible') };
          },
        };
      },
    },
  };
  const graceful = await cleanupStorageUrls(failingClient, BUCKET_IMAGES, [imgUrl1]);
  assert.deepEqual(graceful, []);
});

test('Notificación de contacto por Resend valida configuración, escapa HTML y maneja errores sin romper', async () => {
  assert.equal(escapeHtml('<script>"alert\'&</script>'), '&lt;script&gt;&quot;alert&#39;&amp;&lt;/script&gt;');

  let called = false;
  const skipped = await notifyNewContactMessage(
    { nombre: 'Ana', email: 'ana@ejemplo.com', mensaje: 'Hola desde el formulario' },
    {
      apiKey: null,
      to: 'dest@ejemplo.com',
      fetchImpl: async () => {
        called = true;
        return { ok: true, status: 200 };
      },
    }
  );
  assert.deepEqual(skipped, { sent: false, reason: 'not_configured' });
  assert.equal(called, false);

  const requests = [];
  const okResult = await notifyNewContactMessage(
    {
      nombre: 'Ana\r\nInyectada <b\u003e',
      email: 'ana@ejemplo.com',
      mensaje: 'Hola <script>xss()</script>\nSegunda línea',
    },
    {
      apiKey: 're_test_key',
      to: 'dering@ejemplo.com',
      from: 'Portafolio <onboarding@resend.dev>',
      fetchImpl: async (url, init) => {
        requests.push({ url, init });
        return { ok: true, status: 200 };
      },
    }
  );
  assert.deepEqual(okResult, { sent: true });
  assert.equal(requests.length, 1);
  assert.equal(requests[0].url, 'https://api.resend.com/emails');
  assert.equal(requests[0].init.method, 'POST');
  assert.equal(requests[0].init.headers.Authorization, 'Bearer re_test_key');

  const sentBody = JSON.parse(requests[0].init.body);
  assert.equal(sentBody.from, 'Portafolio <onboarding@resend.dev>');
  assert.deepEqual(sentBody.to, ['dering@ejemplo.com']);
  assert.equal(sentBody.reply_to, 'ana@ejemplo.com');
  assert.ok(!/[\r\n]/.test(sentBody.subject));
  assert.ok(sentBody.html.includes('&lt;script&gt;xss()&lt;/script&gt;<br />Segunda línea'));
  assert.ok(!sentBody.html.includes('<script>'));

  const httpErrResult = await notifyNewContactMessage(
    { nombre: 'Ana', email: 'ana@ejemplo.com', mensaje: 'Prueba error HTTP' },
    {
      apiKey: 're_test_key',
      to: 'dering@ejemplo.com',
      fetchImpl: async () => ({ ok: false, status: 500 }),
    }
  );
  assert.deepEqual(httpErrResult, { sent: false, status: 500 });

  const netErrResult = await notifyNewContactMessage(
    { nombre: 'Ana', email: 'ana@ejemplo.com', mensaje: 'Prueba error red' },
    {
      apiKey: 're_test_key',
      to: 'dering@ejemplo.com',
      fetchImpl: async () => {
        throw new Error('Timeout');
      },
    }
  );
  assert.deepEqual(netErrResult, { sent: false, reason: 'network_error' });
});
