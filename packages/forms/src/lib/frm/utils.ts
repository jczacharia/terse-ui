/**
 * @fileoverview Shared utilities for terse-ui forms.
 */

/**
 * Global counter for generating unique IDs.
 * Ensures uniqueness across the application lifecycle.
 */
let idCounter = 0;

/**
 * Generates a unique ID with the given prefix.
 *
 * @param prefix - The prefix for the ID (e.g., 'fdr', 'frm')
 * @returns A unique ID string like 'fdr-1', 'fdr-2', etc.
 *
 * @example
 * ```typescript
 * generateId('fdr') // 'fdr-1'
 * generateId('fdr') // 'fdr-2'
 * generateId('frm') // 'frm-3'
 * ```
 */
export function generateId(prefix: string): string {
  return `${prefix}-${++idCounter}`;
}

/**
 * Resets the ID counter. Only use in tests!
 * @internal
 */
export function resetIdCounter(): void {
  idCounter = 0;
}
