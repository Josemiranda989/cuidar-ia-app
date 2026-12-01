import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';
import { prisma, resetDb } from './test-db.js';

const backendDir = fileURLToPath(new URL('..', import.meta.url));
const caregiverA = '10000000-0000-4000-8000-000000000001';
const caregiverB = '20000000-0000-4000-8000-000000000002';

let apiServer;
let jwksServer;
let apiUrl;
let issuer;
let privateKey;
let userA;
let userB;
let personA;
let doctorA;
let conditionA;
let medicationA;
let doseA;

function listen(server) {
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server.address().port));
  });
}

async function close(server) {
  if (!server) return;
  server.closeAllConnections();
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

async function signToken(subject, audience = 'authenticated', tokenIssuer = issuer) {
  return new SignJWT({
    email: `${subject}@example.test`,
    user_metadata: { full_name: `Cuidador ${subject}` }
  })
    .setProtectedHeader({ alg: 'RS256', kid: 'auth-test-key' })
    .setIssuer(tokenIssuer)
    .setAudience(audience)
    .setSubject(subject)
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(privateKey);
}

async function api(method, path, token, body, extraHeaders = {}) {
  const headers = { ...extraHeaders };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return { status: response.status, body: await response.json() };
}

before(async () => {
  await resetDb();

  const keys = await generateKeyPair('RS256');
  privateKey = keys.privateKey;
  const publicJwk = await exportJWK(keys.publicKey);
  publicJwk.kid = 'auth-test-key';
  publicJwk.alg = 'RS256';
  publicJwk.use = 'sig';

  jwksServer = createServer((req, res) => {
    if (req.url !== '/auth/v1/.well-known/jwks.json') {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ keys: [publicJwk] }));
  });
  const jwksPort = await listen(jwksServer);
  process.env.SUPABASE_URL = `http://127.0.0.1:${jwksPort}`;
  issuer = `${process.env.SUPABASE_URL}/auth/v1`;

  userA = await signToken(caregiverA);
  userB = await signToken(caregiverB);

  const { default: app } = await import('../src/app.js');
  apiServer = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    apiServer.once('error', reject);
    apiServer.once('listening', resolve);
  });
  apiUrl = `http://127.0.0.1:${apiServer.address().port}/api`;
});

after(async () => {
  await close(apiServer);
  await close(jwksServer);
  await prisma.$disconnect();
});

test('health is public and protected routes reject missing or invalid tokens', async () => {
  assert.equal((await api('GET', '/health')).status, 200);

  const missing = await api('GET', '/dependents');
  assert.equal(missing.status, 401);
  assert.equal(missing.body.status, 'error');
  assert.equal(typeof missing.body.data.message, 'string');

  const wrongAudience = await signToken(caregiverA, 'anon');
  assert.equal((await api('GET', '/dependents', wrongAudience)).status, 401);
});

test('valid tokens create caregivers and never trust caller-supplied caregiver ids', async () => {
  const created = await api(
    'POST',
    `/dependents?cuidador_id=${caregiverB}`,
    userA,
    {
      nombre_completo: 'Persona A',
      fecha_nacimiento: '1950-01-01',
      cuidador_id: caregiverB
    },
    { 'x-cuidador-id': caregiverB }
  );
  assert.equal(created.status, 201);
  personA = created.body.data;
  assert.equal(personA.cuidador_id, caregiverA);

  const caregiverRow = await prisma.cuidador.findUnique({ where: { id: caregiverA } });
  assert.equal(caregiverRow.nombre, `Cuidador ${caregiverA}`);

  const doctor = await api('POST', '/doctors', userA, {
    persona_id: personA.id,
    nombre: 'Dra. A'
  });
  assert.equal(doctor.status, 201);
  doctorA = doctor.body.data;

  const condition = await api('POST', '/conditions', userA, {
    persona_id: personA.id,
    tipo: 'diagnostico',
    descripcion: 'Hipertensión'
  });
  assert.equal(condition.status, 201);
  conditionA = condition.body.data;

  const medication = await api('POST', '/medications', userA, {
    persona_id: personA.id,
    medico_id: doctorA.id,
    droga: 'enalapril',
    concentracion: '10 mg',
    cantidad_por_toma: 1,
    forma: 'comprimido',
    fecha_inicio: '2026-01-01',
    horarios: [{ hora: '08:00' }]
  });
  assert.equal(medication.status, 201);
  medicationA = medication.body.data;

  const dose = await api('POST', '/doses', userA, {
    horario_id: medicationA.horarios[0].id,
    fecha: '2026-01-02',
    estado: 'tomada'
  });
  assert.equal(dose.status, 201);
  doseA = dose.body.data;
});

test('a caregiver cannot read, change, delete, or attach another caregiver resources', async () => {
  const created = await api(
    'POST',
    `/dependents?cuidador_id=${caregiverA}`,
    userB,
    {
      nombre_completo: 'Persona B',
      fecha_nacimiento: '1951-01-01',
      cuidador_id: caregiverA
    },
    { 'x-cuidador-id': caregiverA }
  );
  assert.equal(created.status, 201);
  assert.equal(created.body.data.cuidador_id, caregiverB);

  const doctor = await api('POST', '/doctors', userB, {
    persona_id: created.body.data.id,
    nombre: 'Dr. B'
  });
  assert.equal(doctor.status, 201);

  await prisma.medicacion.update({
    where: { id: medicationA.id },
    data: { medico_id: doctor.body.data.id }
  });
  const medicationWithForeignDoctor = await api(
    'GET',
    `/medications/${medicationA.id}`,
    userA
  );
  assert.equal(medicationWithForeignDoctor.body.data.medico, null);
  await prisma.medicacion.update({
    where: { id: medicationA.id },
    data: { medico_id: doctorA.id }
  });

  const ownList = await api('GET', `/dependents?cuidador_id=${caregiverA}`, userB);
  assert.deepEqual(ownList.body.data.map((person) => person.id), [created.body.data.id]);

  const scopedLists = [
    `/doctors?personaId=${personA.id}`,
    `/conditions?personaId=${personA.id}`,
    `/medications?personaId=${personA.id}`,
    `/doses?personaId=${personA.id}`
  ];
  for (const path of scopedLists) {
    const response = await api('GET', path, userB);
    assert.equal(response.status, 200, path);
    assert.deepEqual(response.body.data, [], path);
  }

  const resources = [
    ['dependents', personA.id, { nombre_completo: 'No autorizado' }],
    ['doctors', doctorA.id, { nombre: 'No autorizado' }],
    ['conditions', conditionA.id, { descripcion: 'No autorizado' }],
    ['medications', medicationA.id, { estado: 'discontinuada' }]
  ];
  for (const [resource, id, update] of resources) {
    assert.equal((await api('GET', `/${resource}/${id}`, userB)).status, 404);
    assert.equal((await api('PATCH', `/${resource}/${id}`, userB, update)).status, 404);
    assert.equal((await api('DELETE', `/${resource}/${id}`, userB)).status, 404);
  }
  assert.equal((await api('DELETE', `/doses/${doseA.id}`, userB)).status, 404);

  assert.equal(
    (await api('POST', '/doctors', userB, { persona_id: personA.id, nombre: 'Dra. B' })).status,
    404
  );
  assert.equal(
    (
      await api('POST', '/conditions', userB, {
        persona_id: personA.id,
        tipo: 'diagnostico',
        descripcion: 'No autorizado'
      })
    ).status,
    404
  );
  assert.equal(
    (
      await api('POST', '/medications', userB, {
        persona_id: personA.id,
        droga: 'enalapril',
        concentracion: '10 mg',
        cantidad_por_toma: 1,
        forma: 'comprimido',
        fecha_inicio: '2026-01-01'
      })
    ).status,
    404
  );
  assert.equal(
    (
      await api('POST', '/doses', userB, {
        horario_id: medicationA.horarios[0].id,
        fecha: '2026-01-02',
        estado: 'tomada'
      })
    ).status,
    404
  );

  assert.equal((await api('GET', `/dependents/${personA.id}`, userA)).status, 200);
  assert.equal((await api('GET', `/medications/${medicationA.id}`, userA)).status, 200);
});

test('production refuses to start without SUPABASE_URL', () => {
  const startup = spawnSync(
    process.execPath,
    ['--input-type=module', '-e', "import('./src/middlewares/auth.middleware.js')"],
    {
      cwd: backendDir,
      env: { ...process.env, NODE_ENV: 'production', SUPABASE_URL: '' },
      encoding: 'utf8'
    }
  );
  assert.notEqual(startup.status, 0);
  assert.match(startup.stderr, /SUPABASE_URL es obligatorio en producción/);
});
