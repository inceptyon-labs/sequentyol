/**
 * Copies a link to the clipboard, or opens the native share sheet on touch devices.
 */

import { useEffect, useRef, useState } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from './Button';

interface ShareButtonProps {
  /** Defaults to the current page URL. A function is called when the button is pressed. */
  url?: string | (() => string);
  title?: string;
  text?: string;
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

const RESET_MS = 2000;

export function ShareButton({
  url,
  title,
  text,
  label = 'Copy link',
  variant = 'secondary',
  size = 'sm',
  className,
}: ShareButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const share = async () => {
    const link = typeof url === 'function' ? url() : (url ?? window.location.href);
    if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ url: link, title, text });
      } catch {
        // Dismissed by the user.
      }
      return;
    }
    let next: 'copied' | 'failed' = 'copied';
    try {
      await navigator.clipboard.writeText(text ? `${text}\n${link}` : link);
    } catch {
      next = 'failed';
    }
    setStatus(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus('idle'), RESET_MS);
  };

  return (
    <Button variant={variant} size={size} className={className} onClick={() => void share()}>
      <span aria-live="polite">{status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : label}</span>
    </Button>
  );
}
