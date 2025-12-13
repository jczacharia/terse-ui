import { booleanAttribute, computed, Directive, inject, input } from '@angular/core';
import { ValidationError } from '@angular/forms/signals';
import { Base } from '@terse-ui/core';
import { FldCtr } from './fld-ctr';

/**
 * A terse-ui form field error directive.
 *
 * Displays a single validation error with proper accessibility attributes
 * for screen reader announcement.
 *
 * ## A11y Features
 * - `role="alert"` - Announces errors to screen readers
 * - `aria-live="assertive"` - Immediate announcement (implicit with role="alert")
 * - `aria-atomic="true"` - Announces entire content, not just changes
 * - Proper ID for `aria-describedby` association
 *
 * ## Usage Pattern
 *
 * Use with Angular's `@for` to iterate over errors:
 *
 * ```html
 * <form [frm]="loginForm">
 *   <div fldCtr>
 *     <label fldLbl>Email</label>
 *     <input [field]="loginForm.email" fld />
 *     @for (error of loginForm.email().errors(); track $index) {
 *       <span [fldErr]="error">{{ error.message }}</span>
 *     }
 *   </div>
 * </form>
 * ```
 *
 * The `@for` loop handles visibility - errors only render when they exist.
 * Each error element gets proper a11y attributes for screen reader announcement.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/alert/ - WAI-ARIA Alert Pattern
 * @see https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/alert_role
 */
@Directive({
  selector: '[fldErr]',
  host: {
    '[id]': 'errorId()',
    '[attr.role]': '"alert"',
    '[attr.aria-atomic]': '"true"',
    '[attr.aria-hidden]': 'show() ? null : "true"',
    '[style.display]': 'show() ? null : "none"',
  },
})
export class FldErr<T> extends Base {
  /** @internal Reference to the parent field controller. */
  protected readonly fldRt = inject<FldCtr<T>>(FldCtr);

  /**
   * The validation error to display.
   * Passed from the `@for` loop iterating over field errors.
   */
  readonly fldErr = input.required<ValidationError.WithField>();

  /** The error kind (e.g., 'required', 'email', 'minLength'). */
  readonly kind = computed(() => this.fldErr().kind);

  /** The error message (if provided by the validator). */
  readonly message = computed(() => this.fldErr().message);

  /** The generated error container ID. */
  readonly errorId = computed(
    () =>
      `${this.fldRt.fieldId()}.fldErr.${this.fldRt.fldErrs().findIndex((err) => err === this) + 1}`,
  );

  /** The current state of the field. */
  readonly state = computed(() => this.fldRt.state());

  /** Whether to show the error only after the field has been touched. */
  readonly showOnlyAfterTouched = input(true, { transform: booleanAttribute });

  /** Whether to show the error. */
  readonly show = computed(() => (this.showOnlyAfterTouched() ? this.state().touched() : true));
}
