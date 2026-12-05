import nodemailer from 'nodemailer';
import { contactEmailHtml, type ContactInput } from './contactForm';

// Server-only helper (deliberately NOT a 'use server' action: an exported action could be called
// from any browser with an arbitrary recipient and body, turning the site into a spam relay).
const CONTACT_RECIPIENT = 'msz.kosice@gmail.com';

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter {
  const user = process.env.SMTP_SERVER_USERNAME;
  const pass = process.env.SMTP_SERVER_PASSWORD;

  if (!user || !pass) {
    throw new Error('Missing SMTP_SERVER_USERNAME or SMTP_SERVER_PASSWORD environment variable.');
  }

  // `service: 'gmail'` applies Gmail's own host/port/TLS settings (smtp.gmail.com:465); nodemailer
  // lets them override host/port options, which is how the previous config effectively worked.
  transporter ??= nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
  return transporter;
}

export async function sendContactEmail(input: ContactInput): Promise<string> {
  const from = process.env.SMTP_SERVER_USERNAME as string;
  const info = await getTransporter().sendMail({
    from: `"MSZ Košice web" <${from}>`,
    to: CONTACT_RECIPIENT,
    replyTo: { name: input.name, address: input.email },
    subject: `[Web] ${input.subject}`,
    text: `Správa od ${input.name} (${input.email}):\n\n${input.message}`,
    html: contactEmailHtml(input),
  });
  return info.messageId;
}
