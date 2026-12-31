'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { buildSessionCookie, generateSessionToken, hashPassword, hashSessionToken, verifyPassword } = require('./auth');

test('a mesma senha gera hashes diferentes e os dois validam', async () => {
  const [a, b] = await Promise.all([hashPassword('valor-de-teste'), hashPassword('valor-de-teste')]);
  assert.notEqual(a, b);
  assert.equal(await verifyPassword('valor-de-teste', a), true);
  assert.equal(await verifyPassword('valor-de-teste', b), true);
});

test('recusa senha errada e hash malformado', async () => {
  const hash = await hashPassword('valor-de-teste');
  assert.equal(await verifyPassword('outro-valor', hash), false);
  for (const invalid of [null, '', 'scrypt$', 'md5$sal$abcd', 'scrypt$sal$nao-hex']) {
    assert.equal(await verifyPassword('valor-de-teste', invalid), false);
  }
});

test('token de sessão tem 256 bits e o hash guardado não o revela', () => {
  const token = generateSessionToken();
  assert.match(token, /^[a-f0-9]{64}$/);
  assert.notEqual(hashSessionToken(token), token);
  assert.equal(hashSessionToken(token), hashSessionToken(token));
});

test('cookie sai com as proteções esperadas', () => {
  const cookie = buildSessionCookie('sessao', 'abc', 60_000);
  for (const part of ['HttpOnly', 'Secure', 'SameSite=Lax', 'Max-Age=60']) assert.ok(cookie.includes(part));
});
