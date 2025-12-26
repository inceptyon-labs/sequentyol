/**
 * Badge component for labels and status indicators
 */

import type { ReactNode } from 'react';

export type BadgeVariant =
  | 'default'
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
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'warning';

export type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'theme-badge-deficient',
  perfect: 'theme-badge-perfect',
  aspiring: 'theme-badge-aspiring',
  abundant: 'theme-badge-abundant',
  cycle: 'theme-badge-cycle',
  terminal: 'theme-badge-terminal',
  'colossally-abundant': 'theme-badge-colossally-abundant',
  amicable: 'theme-badge-amicable',
  sociable: 'theme-badge-sociable',
  'record-holder': 'theme-badge-record-holder',
  'high-peak': 'theme-badge-high-peak',
  // Generic variants
  primary: 'theme-badge-primary',
  secondary: 'theme-badge-secondary',
  accent: 'theme-badge-accent',
  warning: 'theme-badge-warning',
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'px-1.5 py-0.5 text-[10px]',
  md: 'px-2 py-0.5 text-xs',
};

export function Badge({ variant = 'default', size = 'md', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {children}
    </span>
  );
}
