import { formatNumber } from '../lib/format';
import { MAX_PASSPORT } from '@sequentyol/math';
import { AppLink } from '../lib/router';
import { NumberSearch } from './NumberSearch';

export default function MissingPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-16 flex flex-col items-center gap-4 text-center">
      <h1 tabIndex={-1} className="text-3xl font-bold theme-heading focus:outline-none">
        Page not found
      </h1>
      <p className="theme-muted">Number pages exist for whole numbers from 1 to {formatNumber(MAX_PASSPORT)}.</p>
      <div className="flex">
        <NumberSearch />
      </div>
      <AppLink href="/" className="theme-link">
        Go to the home page
      </AppLink>
    </div>
  );
}
