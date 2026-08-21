/**
 * Keyboard entry point into the graph: type a number, press Enter
 */

import { useState, type FormEvent } from 'react';
import { Input } from '@sequentyol/ui';
import { useCollatzStore } from '../../state/store';
import { parsePositiveInteger } from '../compute/parseInput';

export function JumpToNumber() {
  const [value, setValue] = useState('');
  const jumpToNumber = useCollatzStore((s) => s.jumpToNumber);
  const parsed = value.trim() === '' ? null : parsePositiveInteger(value);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (parsed?.ok) jumpToNumber(parsed.value);
  };

  return (
    <form onSubmit={onSubmit} role="search" aria-label="Jump to number">
      <Input
        label="Jump to number"
        inputMode="numeric"
        autoComplete="off"
        placeholder="e.g. 6171"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        error={parsed && !parsed.ok ? parsed.error : undefined}
        hint="Press Enter to select it and centre the view"
      />
    </form>
  );
}
