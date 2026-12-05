import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateContactInput, escapeHtml, contactEmailHtml, CONTACT_LIMITS } from '../app/lib/contactForm.ts';

const valid = { name: 'Ján Hrach', email: 'jan@priklad.sk', subject: 'Podnet', message: 'Ahoj\nriadok 2' };

test('valid input passes and is trimmed', () => {
  const result = validateContactInput({ ...valid, name: '  Ján Hrach  ' });
  assert.equal(result.ok, true);
  assert.equal(result.value.name, 'Ján Hrach');
  assert.equal(result.value.message, 'Ahoj\nriadok 2');
});

test('missing or whitespace-only fields are rejected', () => {
  for (const key of ['name', 'email', 'subject', 'message']) {
    assert.equal(validateContactInput({ ...valid, [key]: '   ' }).ok, false, key);
    assert.equal(validateContactInput({ ...valid, [key]: undefined }).ok, false, key);
  }
  assert.equal(validateContactInput({}).ok, false);
});

test('invalid e-mails are rejected', () => {
  for (const email of ['jan', 'jan@', '@priklad.sk', 'jan@priklad', 'jan priklad@x.sk', 'a@b.c', 'x@y.sk>,evil@z.sk']) {
    assert.equal(validateContactInput({ ...valid, email }).ok, false, email);
  }
  assert.equal(validateContactInput({ ...valid, email: 'jan.hrach+msz@stud.gym-kosice.sk' }).ok, true);
});

test('header injection via CR/LF in subject is neutralised', () => {
  const result = validateContactInput({ ...valid, subject: 'Ahoj\r\nBcc: victim@example.com' });
  assert.equal(result.ok, true);
  assert.equal(result.value.subject.includes('\n'), false);
  assert.equal(result.value.subject.includes('\r'), false);
});

test('over-long fields are rejected', () => {
  assert.equal(validateContactInput({ ...valid, message: 'x'.repeat(CONTACT_LIMITS.message + 1) }).ok, false);
  assert.equal(validateContactInput({ ...valid, message: 'x'.repeat(CONTACT_LIMITS.message) }).ok, true);
});

test('HTML in name and message is escaped in the e-mail body', () => {
  assert.equal(escapeHtml(`<script>"x"&'y'</script>`), '&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/script&gt;');
  const html = contactEmailHtml({ ...valid, name: '<b>Evil</b>', message: '<img src=x onerror=alert(1)>\nok' });
  assert.equal(html.includes('<img'), false);
  assert.equal(html.includes('<b>Evil'), false);
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;<br>ok'));
});

test('non-string values (forged requests) are treated as empty', () => {
  assert.equal(validateContactInput({ ...valid, email: ['a@b.sk'] }).ok, false);
});
