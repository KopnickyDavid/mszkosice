'use client';

import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { confirmMessage: string };

/** Submit button that asks for confirmation first (React drops string `onsubmit` attributes). */
export default function ConfirmSubmitButton({ confirmMessage, onClick, ...props }: Props) {
  return (
    <button
      type="submit"
      {...props}
      onClick={(event) => {
        if (!window.confirm(confirmMessage)) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
    />
  );
}
