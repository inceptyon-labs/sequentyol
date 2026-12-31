/**
 * A number with many digits. It wraps after a comma, never before one.
 */

import { Fragment } from 'react';

export function LongNumber({ value }: { value: bigint | number }) {
  return value
    .toLocaleString('en-US')
    .split(/(?<=,)/)
    .map((group, i) => (
      <Fragment key={i}>
        {group}
        <wbr />
      </Fragment>
    ));
}
