import { useState, type FormEvent } from 'react';
import { Button, Input } from '@sequentyol/ui';
import { parseWholeNumber } from '../lib/format';
import { MAX_STEPS, MIN_STEPS } from './numberForDay';
import { MAX_GUESSES } from './guess';

interface GuessFormProps {
  guesses: readonly number[];
  onGuess: (value: number) => void;
}

export function GuessForm({ guesses, onGuess }: GuessFormProps) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = parseWholeNumber(text, MIN_STEPS, MAX_STEPS);
    if (value === null) return setError(`Type a whole number from ${MIN_STEPS} to ${MAX_STEPS}.`);
    if (guesses.includes(value)) return setError(`You already tried ${value}.`);
    setText('');
    setError(undefined);
    onGuess(value);
  };

  return (
    <form onSubmit={onSubmit} className="flex items-start gap-2 min-h-[5.5rem]">
      <div className="w-56">
        <Input
          label={`Guess ${guesses.length + 1} of ${MAX_GUESSES}: how many steps?`}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="go"
          maxLength={4}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setError(undefined);
          }}
          error={error}
          hint={`From ${MIN_STEPS} to ${MAX_STEPS}`}
        />
      </div>
      <Button type="submit" className="mt-6 border-2">
        Guess
      </Button>
    </form>
  );
}
