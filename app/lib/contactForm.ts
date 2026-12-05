export const CONTACT_LIMITS = { name: 120, email: 200, subject: 200, message: 5000 } as const;

export type ContactInput = { name: string; email: string; subject: string; message: string };

export type ContactValidation = { ok: true; value: ContactInput } | { ok: false; error: string };

const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

/** Removes CR/LF so user input can never inject extra e-mail headers via the subject. */
const singleLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim();

export function validateContactInput(raw: Record<string, unknown>): ContactValidation {
  const text = (key: string) => (typeof raw[key] === 'string' ? (raw[key] as string) : '');
  const value: ContactInput = {
    name: singleLine(text('name')),
    email: singleLine(text('email')),
    subject: singleLine(text('subject')),
    message: text('message').trim(),
  };

  if (!value.name || !value.email || !value.subject || !value.message) {
    return { ok: false, error: 'Vyplňte všetky polia.' };
  }
  if (!EMAIL_PATTERN.test(value.email)) {
    return { ok: false, error: 'Zadajte platnú e-mailovú adresu.' };
  }
  for (const key of Object.keys(CONTACT_LIMITS) as Array<keyof ContactInput>) {
    if (value[key].length > CONTACT_LIMITS[key]) {
      return { ok: false, error: `Pole je príliš dlhé (max ${CONTACT_LIMITS[key]} znakov).` };
    }
  }
  return { ok: true, value };
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function contactEmailHtml(input: ContactInput): string {
  const message = escapeHtml(input.message).replace(/\r?\n/g, '<br>');
  return `<p>Správa od ${escapeHtml(input.name)} (${escapeHtml(input.email)}):</p><p>${message}</p>`;
}
