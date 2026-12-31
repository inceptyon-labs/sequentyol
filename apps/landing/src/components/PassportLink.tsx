import type { ReactNode } from 'react';
import { isIndexed, passportHref } from '../lib/passportPath';
import { AppLink } from '../lib/router';

interface PassportLinkProps {
  n: number;
  children: ReactNode;
  className?: string;
  'aria-label'?: string;
}

/** Links to a number page; crawlers are told not to follow it past the indexed range. */
export function PassportLink({ n, className = 'theme-link', ...props }: PassportLinkProps) {
  return <AppLink href={passportHref(n)} rel={isIndexed(n) ? undefined : 'nofollow'} className={className} {...props} />;
}
