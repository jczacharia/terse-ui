import { computed, Directive, inject } from '@angular/core';
import { Base } from '@terse-ui/core';
import { Fdr } from './fdr';

/**
 * A terse-ui form field hint directive.
 *
 * Provides descriptive help text that is linked to the field via `aria-describedby`.
 *
 * ## A11y Features
 * - Proper ID for `aria-describedby` association
 * - Always visible (unlike errors which are conditional)
 *
 * @example
 * ```html
 * <span fldHint>We'll never share your email with anyone</span>
 * ```
 *
 * @example Multiple hints
 * ```html
 * <span fldHint>Password must be at least 8 characters</span>
 * <span fldHint>Include at least one number and one special character</span>
 * ```
 *
 * @see https://www.w3.org/WAI/tutorials/forms/instructions/ - W3C Form Instructions Tutorial
 */
@Directive({
  selector: '[fldHint]',
  host: {
    '[id]': 'hintId()',
  },
})
export class FldHint<T> extends Base<FldHint<T>> {
  /** @internal Reference to the parent field root. */
  protected readonly fldRt = inject<Fdr<T>>(Fdr);

  /** The generated hint container ID. */
  readonly hintId = computed(() => this.fldRt.hintId());

  /** The current state of the field. */
  readonly state = computed(() => this.fldRt.state());

  /** The current value of the field. */
  readonly value = computed(() => this.state().value());
}
