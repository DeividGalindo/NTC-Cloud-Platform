'use strict';

// Senhas com scrypt e salt por usuário. A sessão é um token aleatório de 256 bits:
// o navegador recebe o token em cookie HttpOnly e o banco guarda apenas o hash dele.

const crypto = require('node:crypto');
const { promisify } = require('node:util');

const scrypt = promisify(crypto.scrypt);
const KEY_LENGTH = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 5 };

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, KEY_LENGTH, SCRYPT_OPTIONS);
  return `scrypt$${salt}$${key.toString('hex')}`;
}

async function verifyPassword(password, passwordHash) {
  if (typeof passwordHash !== 'string') return false;
  const [algorithm, salt, stored] = passwordHash.split('$');
  if (algorithm !== 'scrypt' || !salt || !stored || !/^[a-f0-9]+$/i.test(stored)) return false;

  const key = await scrypt(password, salt, KEY_LENGTH, SCRYPT_OPTIONS);
  const storedKey = Buffer.from(stored, 'hex');
  return storedKey.length === key.length && crypto.timingSafeEqual(storedKey, key);
}

function generateSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

function hashSessionToken(token) {
  return crypto.createHash('sha256').update(String(token || '')).digest('hex');
}

function buildSessionCookie(name, token, maxAgeMs) {
  return [
    `${name}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=Lax',
    `Max-Age=${Math.floor(maxAgeMs / 1000)}`
  ].join('; ');
}

module.exports = { buildSessionCookie, generateSessionToken, hashPassword, hashSessionToken, verifyPassword };
