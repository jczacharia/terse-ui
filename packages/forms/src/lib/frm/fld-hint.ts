import { booleanAttribute, computed, Directive, inject, input } from '@angular/core';
import { Base } from '@terse-ui/core';
import { FldCtr } from './fld-ctr';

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
    '[attr.aria-hidden]': 'show() ? null : "true"',
    '[style.display]': 'show() ? null : "none"',
  },
})
export class FldHint<T> extends Base {
  /** @internal Reference to the parent field controller. */
  protected readonly fldRt = inject<FldCtr<T>>(FldCtr);

  /** The generated hint container ID. */
  readonly hintId = computed(
    () =>
      `${this.fldRt.fieldId()}.fldHint.${this.fldRt.fldHints().findIndex((hint) => hint === this) + 1}`,
  );

  /** The current state of the field. */
  readonly state = computed(() => this.fldRt.state());

  /** The current value of the field. */
  readonly value = computed(() => this.state().value());

  /** Whether to hide the hint when there are errors. */
  readonly hideWhenErrors = input(true, { transform: booleanAttribute });

  /** Whether to show the hint. */
  readonly show = computed(() => (this.hideWhenErrors() ? !this.fldRt.anyShownErrors() : true));
}
