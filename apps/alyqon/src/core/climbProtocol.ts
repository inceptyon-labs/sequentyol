/**
 * Message shapes shared by the climb worker and its main-thread client.
 */

import type { ClimbTerm } from './climbMath';

export interface ClimbRequest {
  /** First number to factor */
  readonly value: bigint;
  /** Terms already known, to notice a repeat */
  readonly seen: readonly bigint[];
  readonly maxTerms: number;
  /** Time allowed for each term */
  readonly budgetMs: number;
}

/** hard: a term ran out of time. paused: maxTerms reached. */
export type ClimbEnd = 'ended' | 'loop' | 'hard' | 'paused' | 'failed';

/** The last term carries the outcome with it, so stopping can never separate the two. */
export type ClimbMessage =
  | { readonly type: 'term'; readonly term: ClimbTerm; readonly end: ClimbEnd | null }
  | { readonly type: 'end'; readonly end: ClimbEnd };
