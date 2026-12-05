'use client';

import type { ChangeEvent, InputHTMLAttributes } from 'react';
import { useRef, useState } from 'react';

/** Longest edge after browser-side downscale. The server re-encodes to the same limit. */
const CLIENT_MAX_EDGE = 2560;
const CLIENT_JPEG_QUALITY = 0.9;
/** Files at or under this size are sent untouched (the server compresses them anyway). */
const SKIP_BELOW_BYTES = 1.5 * 1024 * 1024;
/** PNGs may carry transparency, which JPEG would lose; only very large ones are converted. */
const PNG_CONVERT_ABOVE_BYTES = 15 * 1024 * 1024;
const SERVER_MAX_BYTES = 25 * 1024 * 1024;

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'accept'>;

const formatMb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

async function downscale(file: File): Promise<File> {
  if (file.size <= SKIP_BELOW_BYTES) return file;
  if (file.type === 'image/png' && file.size <= PNG_CONVERT_ABOVE_BYTES) return file;
  if (typeof createImageBitmap !== 'function') return file;

  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });

  try {
    const scale = Math.min(1, CLIENT_MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return file;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', CLIENT_JPEG_QUALITY));
    if (!blob || blob.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'foto';
    return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg', lastModified: file.lastModified });
  } finally {
    bitmap.close();
  }
}

function setFormBusy(form: HTMLFormElement | null, busy: boolean) {
  if (!form) return;
  const pending = Number(form.dataset.imagePending ?? '0') + (busy ? 1 : -1);
  form.dataset.imagePending = String(Math.max(0, pending));

  form.querySelectorAll<HTMLButtonElement | HTMLInputElement>('button:not([type="button"]), input[type="submit"]').forEach((button) => {
    if (pending > 0 && !button.disabled) {
      button.disabled = true;
      button.dataset.disabledByImageInput = 'true';
    } else if (pending <= 0 && button.dataset.disabledByImageInput) {
      button.disabled = false;
      delete button.dataset.disabledByImageInput;
    }
  });
}

/**
 * File input for photos. Large photos are downscaled in the browser before the form is sent, so
 * admins can pick full-resolution camera images without hitting request limits. The order of the
 * selected files is preserved (the news image picker relies on it). If anything fails, the original
 * file is kept and the server still compresses it.
 */
export default function ImageFileInput({ onChange, ...props }: Props) {
  const runRef = useRef(0);
  const [status, setStatus] = useState<{ text: string; tone: 'info' | 'error' } | null>(null);

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);

    const input = event.currentTarget;
    const originals = Array.from(input.files ?? []);
    const run = ++runRef.current;

    if (originals.length === 0 || typeof DataTransfer === 'undefined') {
      setStatus(null);
      return;
    }

    setFormBusy(input.form, true);
    setStatus({ text: 'Pripravujem fotky na nahratie…', tone: 'info' });

    try {
      const processed = await Promise.all(originals.map((file) => downscale(file).catch(() => file)));
      if (run !== runRef.current) return;

      const transfer = new DataTransfer();
      processed.forEach((file) => transfer.items.add(file));
      input.files = transfer.files;

      const before = originals.reduce((sum, file) => sum + file.size, 0);
      const after = processed.reduce((sum, file) => sum + file.size, 0);
      const tooLarge = processed.filter((file) => file.size > SERVER_MAX_BYTES);

      if (tooLarge.length > 0) {
        setStatus({ text: `Príliš veľký súbor (max ${formatMb(SERVER_MAX_BYTES)}): ${tooLarge.map((file) => file.name).join(', ')}`, tone: 'error' });
      } else {
        setStatus({
          text: after < before
            ? `Pripravené: ${processed.length} ${processed.length === 1 ? 'fotka' : 'fotky'}, zmenšené z ${formatMb(before)} na ${formatMb(after)}.`
            : `Pripravené: ${processed.length} ${processed.length === 1 ? 'fotka' : 'fotky'} (${formatMb(after)}).`,
          tone: 'info',
        });
      }
    } catch {
      if (run === runRef.current) setStatus(null);
    } finally {
      setFormBusy(input.form, false);
    }
  };

  return (
    <>
      <input {...props} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleChange} />
      {status && (
        <span role="status" className={`block mt-1 text-xs ${status.tone === 'error' ? 'text-red-300' : 'text-kosice-gray'}`}>
          {status.text}
        </span>
      )}
    </>
  );
}
