'use server';

import { validateContactInput } from '@/app/lib/contactForm';
import { sendContactEmail } from '@/app/lib/sendEmail';

export type ContactFormState = {
  status: 'idle' | 'success' | 'error';
  message: string;
  /** Submitted values, returned on error so the form can refill them (React resets forms after an action). */
  fields?: Record<'name' | 'email' | 'subject' | 'message', string>;
};

export async function submitContactForm(_previous: ContactFormState, formData: FormData): Promise<ContactFormState> {
  // Honeypot: real visitors never see or fill this field; bots that do get a fake success.
  if (String(formData.get('website') ?? '').trim()) {
    return { status: 'success', message: 'Ďakujeme, správa bola odoslaná.' };
  }

  const fields = {
    name: String(formData.get('name') ?? ''),
    email: String(formData.get('email') ?? ''),
    subject: String(formData.get('subject') ?? ''),
    message: String(formData.get('message') ?? ''),
  };
  const validation = validateContactInput(fields);
  if (!validation.ok) {
    return { status: 'error', message: validation.error, fields };
  }

  try {
    await sendContactEmail(validation.value);
    return { status: 'success', message: 'Ďakujeme, správa bola odoslaná. Ozveme sa vám čo najskôr.' };
  } catch (error) {
    // Never log credentials; the error object from nodemailer does not contain the password.
    console.error('Contact form e-mail failed:', error instanceof Error ? error.message : error);
    return { status: 'error', message: 'Správu sa nepodarilo odoslať. Skúste to neskôr alebo napíšte na msz.kosice@gmail.com.', fields };
  }
}
