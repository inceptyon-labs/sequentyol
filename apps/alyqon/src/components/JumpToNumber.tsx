/**
 * JumpToNumber - keyboard-friendly way to select and center a node in the graph
 */

import { useMemo, useState, type FormEvent } from 'react';
import { Button, Input } from '@sequentyol/ui';
import { useStore } from '../state/store';
import { parseSafeInteger } from '../utils/parseInteger';

export function JumpToNumber() {
  const [raw, setRaw] = useState('');
  const focusNode = useStore((s) => s.focusNode);
  const nodeCount = useStore((s) => s.graph.nodes.size);

  const parsed = useMemo(() => parseSafeInteger(raw, 'Number', { min: 0 }), [raw]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (parsed.value === null) return;
    focusNode(parsed.value);
  };

  return (
    <form onSubmit={onSubmit} className="flex items-end gap-2" aria-label="Jump to a number in the graph">
      <div className="flex-1 min-w-0">
        <Input
          label="Jump to number"
          inputMode="numeric"
          autoComplete="off"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          placeholder="Select and center a node"
          error={parsed.error ?? undefined}
          disabled={nodeCount === 0}
          className="font-mono text-sm"
        />
      </div>
      <Button type="submit" variant="secondary" disabled={parsed.value === null || nodeCount === 0}>
        Go
      </Button>
    </form>
  );
}
