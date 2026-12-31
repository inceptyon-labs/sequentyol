/**
 * One line saying what the climb is doing, with the button that changes it.
 */

import { useEffect, useState } from 'react';
import { Button } from '@sequentyol/ui';
import { useClimbStore } from '../../state/climbStore';
import { describeNumber } from '../../utils/bigFormat';
import { resumeLabel, statusText } from './statusText';

/** Quick terms go by unmentioned. */
const MENTION_AFTER_S = 2;

function CurrentTerm() {
  const pending = useClimbStore((s) => s.pending);
  const since = useClimbStore((s) => s.pendingSince);
  const step = useClimbStore((s) => s.terms.length);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, []);

  const seconds = Math.floor((now - since) / 1000);
  if (pending === null || seconds < MENTION_AFTER_S) return null;
  return (
    <span className="theme-muted">
      {' '}
      Factoring step {step.toLocaleString()}, {describeNumber(pending)}: {seconds} s
    </span>
  );
}

export function ClimbStatusBar() {
  const start = useClimbStore((s) => s.start);
  const terms = useClimbStore((s) => s.terms);
  const pending = useClimbStore((s) => s.pending);
  const status = useClimbStore((s) => s.status);
  const budgetLevel = useClimbStore((s) => s.budgetLevel);
  const stop = useClimbStore((s) => s.stop);
  const keepGoing = useClimbStore((s) => s.keepGoing);

  if (start === null) return null;
  const resume = resumeLabel(status, budgetLevel);

  return (
    <div className="theme-notice rounded-lg px-3 py-2 min-h-[3.75rem] sm:min-h-[3.25rem] flex items-center gap-3 text-sm">
      <p className="flex-1 min-w-0">
        <span role="status">{statusText({ start, terms, pending, status, budgetLevel })}</span>
        {status === 'running' && <CurrentTerm />}
      </p>
      {status === 'running' && (
        <Button size="sm" variant="secondary" className="px-4" onClick={stop}>
          Stop
        </Button>
      )}
      {resume && (
        <Button size="sm" className="px-4 max-w-[40%] sm:max-w-none" onClick={keepGoing}>
          {resume}
        </Button>
      )}
    </div>
  );
}
