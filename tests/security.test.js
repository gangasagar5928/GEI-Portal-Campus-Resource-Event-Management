import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPassword,
  verifyPassword,
  generateSecureTempPassword,
  sanitizeInput,
  sanitizeObject
} from '../src/utils/security.js';

describe('PBKDF2 password hashing', () => {
  it('hashes and verifies matching passwords with unique salts', async () => {
    const hashA = await hashPassword('CouncilDemo@2026');
    const hashB = await hashPassword('CouncilDemo@2026');

    assert.match(hashA, /^v1:[0-9a-f]{32}:[0-9a-f]{64}$/);
    assert.notEqual(hashA, hashB);
    assert.equal(await verifyPassword('CouncilDemo@2026', hashA), true);
    assert.equal(await verifyPassword('WrongPass@123', hashA), false);
  });

  it('rejects empty or invalid inputs', async () => {
    await assert.rejects(() => hashPassword(''));
    assert.equal(await verifyPassword('', 'v1:abc:def'), false);
    assert.equal(await verifyPassword('pass', ''), false);
  });
});

describe('generateSecureTempPassword', () => {
  it('generates non-predictable strings of requested length', () => {
    const p1 = generateSecureTempPassword(12);
    const p2 = generateSecureTempPassword(12);
    assert.equal(p1.length, 12);
    assert.equal(p2.length, 12);
    assert.notEqual(p1, p2);
  });
});

describe('XSS sanitization', () => {
  it('strips dangerous script/event payloads and escapes HTML brackets', () => {
    const raw = '  <script>alert(1)</script><b>Event</b> onerror=steal()  ';
    const clean = sanitizeInput(raw);
    assert.equal(clean.includes('<script>'), false);
    assert.equal(clean.includes('<'), false);
    assert.equal(clean.includes('onerror='), false);
    assert.ok(clean.includes('&lt;b&gt;Event&lt;/b&gt;'));
  });

  it('recursively sanitizes nested request objects', () => {
    const payload = {
      title: '  Hackathon <img onerror=x> ',
      nested: { notes: 'javascript:void(0) test' },
      equipment: [{ name: 'Mic <1>', qty: 2 }]
    };
    const sanitized = sanitizeObject(payload);
    assert.equal(sanitized.title.includes('onerror='), false);
    assert.equal(sanitized.nested.notes.includes('javascript:'), false);
    assert.equal(sanitized.equipment[0].name, 'Mic &lt;1&gt;');
    assert.equal(sanitized.equipment[0].qty, 2);
  });
});
