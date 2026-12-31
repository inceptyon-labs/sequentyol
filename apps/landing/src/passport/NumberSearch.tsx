import { useState, type FormEvent } from 'react';
import { Button, Input } from '@sequentyol/ui';
import { formatNumber, parseWholeNumber } from '../lib/format';
import { MAX_PASSPORT } from '@sequentyol/math';
import { passportHref } from '../lib/passportPath';
import { navigate } from '../lib/router';

export function NumberSearch() {
  const [text, setText] = useState('');
  const [rejected, setRejected] = useState(false);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const n = parseWholeNumber(text, 1, MAX_PASSPORT);
    setRejected(n === null);
    if (n === null) return;
    setText('');
    navigate(passportHref(n));
  };

  return (
    <form role="search" onSubmit={onSubmit} className="flex flex-1 sm:flex-none items-start gap-2 min-w-0">
      <div className="flex-1 min-w-0 sm:w-56">
        <Input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="go"
          aria-label="Look up another number"
          placeholder="Number"
          maxLength={16}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setRejected(false);
          }}
          error={rejected ? `Type a whole number from 1 to ${formatNumber(MAX_PASSPORT)}` : undefined}
        />
      </div>
      <Button type="submit" className="border-2 whitespace-nowrap">
        Look up
      </Button>
    </form>
  );
}
