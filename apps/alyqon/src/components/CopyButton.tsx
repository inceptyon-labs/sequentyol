import { useEffect, useRef, useState } from 'react';
import { Button } from '@sequentyol/ui';

const RESET_MS = 2000;

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState<string | null>(null);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Copied');
    } catch {
      setStatus('Copy failed');
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(null), RESET_MS);
  };

  return (
    <Button variant="secondary" size="sm" onClick={() => void copy()}>
      <span aria-live="polite">{status ?? label}</span>
    </Button>
  );
}
