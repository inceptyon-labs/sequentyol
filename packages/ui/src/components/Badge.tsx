/**
 * Badge component for labels and status indicators
 */

import type { ReactNode } from 'react';

export type BadgeVariant =
  | 'perfect'
  | 'aspiring'
  | 'abundant'
  | 'cycle'
  | 'terminal'
  | 'colossally-abundant'
  | 'amicable'
  | 'sociable'
  | 'record-holder'
  | 'high-peak'
  // Generic variants
  | 'default'
  | 'primary'
  | 'warning';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: '',
  perfect: 'theme-badge-dot theme-badge-perfect',
  aspiring: 'theme-badge-dot theme-badge-aspiring',
  abundant: 'theme-badge-dot theme-badge-accent',
  cycle: 'theme-badge-dot theme-badge-cycle',
  terminal: 'theme-badge-dot theme-badge-terminal',
  'colossally-abundant': 'theme-badge-dot theme-badge-colossally-abundant',
  amicable: 'theme-badge-dot theme-badge-amicable',
  sociable: 'theme-badge-dot theme-badge-sociable',
  'record-holder': 'theme-badge-dot theme-badge-record-holder',
  'high-peak': 'theme-badge-dot theme-badge-high-peak',
  primary: 'theme-badge-dot theme-badge-primary',
  warning: 'theme-badge-dot theme-badge-warning',
};

export function Badge({ variant = 'default', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium theme-badge ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
