// Зертханалық №9-10, 6-бөлім: API сұраныстарын тестілеу (10 сценарий + қосымша)
// Іске қосу: npm test  (жадтағы SQLite, нағыз дерекқорға тимейді)
process.env.DB_DIALECT = 'sqlite';
process.env.DB_STORAGE = ':memory:';
process.env.JWT_SECRET = 'test_secret';

const { test, before, after } = require('node:test');
const assert = require('node:assert');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const { sequelize, User } = require('../src/models');
const { dbState } = require('../src/middleware/dbReady');

let server;
let base;
let customerToken;
let adminToken;
let productId;

async function api(method, url, { body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(base + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

before(async () => {
  await sequelize.sync({ force: true });
  dbState.ready = true;
  await User.create({ name: 'Admin', email: 'admin@shop.kz', password: 'Admin123!', role: 'admin' });
  server = app.listen(0);
  base = `http://localhost:${server.address().port}/api`;
});

after(async () => {
  server.close();
  await sequelize.close();
});

test('1. Жаңа пайдаланушыны тіркеу -> 201 Created', async () => {
  const r = await api('POST', '/register', {
    body: { name: 'Aruzhan', email: 'aru@mail.kz', password: 'Secret123' },
  });
  assert.strictEqual(r.status, 201);
  assert.strictEqual(r.body.user.role, 'customer');
  assert.strictEqual(r.body.user.password, undefined);
});

test('2. Қате email арқылы тіркелу -> 400 Bad Request', async () => {
  const r = await api('POST', '/register', {
    body: { name: 'Test', email: 'not-an-email', password: 'Secret123' },
  });
  assert.strictEqual(r.status, 400);
  assert.strictEqual(r.body.error.code, 'BAD_REQUEST');
});

test('3. Дұрыс логин және пароль -> 200 OK және JWT', async () => {
  const r = await api('POST', '/login', { body: { email: 'aru@mail.kz', password: 'Secret123' } });
  assert.strictEqual(r.status, 200);
  assert.ok(r.body.token);
  customerToken = r.body.token;

  const a = await api('POST', '/login', { body: { email: 'admin@shop.kz', password: 'Admin123!' } });
  assert.strictEqual(a.status, 200);
  adminToken = a.body.token;
});

test('4. Қате пароль -> 401 Unauthorized', async () => {
  const r = await api('POST', '/login', { body: { email: 'aru@mail.kz', password: 'wrong123' } });
  assert.strictEqual(r.status, 401);
});

test('5. Токенсіз профильді ашу -> 401 Unauthorized', async () => {
  const r = await api('GET', '/profile');
  assert.strictEqual(r.status, 401);
});

test('6. Customer токенімен профильді ашу -> 200 OK', async () => {
  const r = await api('GET', '/profile', { token: customerToken });
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.body.user.email, 'aru@mail.kz');
});

test('7. Customer арқылы тауар қосу -> 403 Forbidden', async () => {
  const r = await api('POST', '/products', {
    token: customerToken,
    body: { name: 'Телефон', price: 100000, stock: 5 },
  });
  assert.strictEqual(r.status, 403);
});

test('8. Admin арқылы ресурс қосу -> 201 Created', async () => {
  const r = await api('POST', '/products', {
    token: adminToken,
    body: { name: 'Телефон', price: 100000, stock: 5, category: 'electronics' },
  });
  assert.strictEqual(r.status, 201);
  productId = r.body.data.id;
});

test('9. Admin арқылы ресурс жою -> 200 OK', async () => {
  const created = await api('POST', '/products', {
    token: adminToken,
    body: { name: 'Жойылатын тауар', price: 10 },
  });
  const r = await api('DELETE', `/products/${created.body.data.id}`, { token: adminToken });
  assert.strictEqual(r.status, 200);
});

test('10. Жарамсыз JWT токенімен сұраныс -> 401 Unauthorized', async () => {
  const fake = jwt.sign({ id: 1, role: 'admin' }, 'wrong_secret');
  const r1 = await api('GET', '/profile', { token: fake });
  const r2 = await api('GET', '/profile', { token: 'abc.def.ghi' });
  assert.strictEqual(r1.status, 401);
  assert.strictEqual(r2.status, 401);
});

// ---- Зертханалық №8: бизнес-қателер ----
test('400: PUT бос денемен', async () => {
  const r = await api('PUT', `/products/${productId}`, { token: adminToken, body: {} });
  assert.strictEqual(r.status, 400);
});

test('403: тіркелу кезінде admin рөлін сұрау', async () => {
  const r = await api('POST', '/register', {
    body: { name: 'Hacker', email: 'h@mail.kz', password: 'Secret123', role: 'admin' },
  });
  assert.strictEqual(r.status, 403);
});

test('404: жоқ тауар', async () => {
  const r = await api('GET', '/products/9999');
  assert.strictEqual(r.status, 404);
});

test('409: email бұрын тіркелген', async () => {
  const r = await api('POST', '/register', {
    body: { name: 'Aruzhan', email: 'ARU@mail.kz', password: 'Secret123' },
  });
  assert.strictEqual(r.status, 409);
});

test('422: қоймадағыдан көп тауарға тапсырыс', async () => {
  const r = await api('POST', '/orders', {
    token: customerToken,
    body: { productId, quantity: 100 },
  });
  assert.strictEqual(r.status, 422);
});

test('201 + 403: customer өз тапсырысы, басқа customer бас тарта алмайды', async () => {
  const order = await api('POST', '/orders', { token: customerToken, body: { productId, quantity: 2 } });
  assert.strictEqual(order.status, 201);

  await api('POST', '/register', { body: { name: 'Bolat', email: 'bolat@mail.kz', password: 'Secret123' } });
  const login = await api('POST', '/login', { body: { email: 'bolat@mail.kz', password: 'Secret123' } });
  const r = await api('PATCH', `/orders/${order.body.data.id}/cancel`, { token: login.body.token });
  assert.strictEqual(r.status, 403);

  const own = await api('PATCH', `/orders/${order.body.data.id}/cancel`, { token: customerToken });
  assert.strictEqual(own.status, 200);
});

test('503: дерекқор қолжетімсіз', async () => {
  dbState.ready = false;
  const r = await api('GET', '/products');
  dbState.ready = true;
  assert.strictEqual(r.status, 503);
});

test('429: логин әрекеттері тым көп', async () => {
  let last;
  for (let i = 0; i < 25; i++) {
    last = await api('POST', '/login', { body: { email: 'x@mail.kz', password: 'wrong123' } });
  }
  assert.strictEqual(last.status, 429);
});
