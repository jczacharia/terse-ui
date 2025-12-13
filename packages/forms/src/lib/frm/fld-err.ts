import { computed, Directive, inject, input } from '@angular/core';
import { Base } from '@terse-ui/core';
import { Fdr } from './fdr';

/**
 * A terse-ui form field error directive.
 *
 * Displays validation error messages with proper accessibility attributes
 * for screen reader announcement.
 *
 * ## A11y Features
 * - `role="alert"` - Announces errors to screen readers
 * - `aria-live="assertive"` - Immediate announcement (implicit with role="alert")
 * - `aria-atomic="true"` - Announces entire content, not just changes
 * - Proper ID for `aria-describedby` association
 *
 * ## Usage Patterns
 *
 * ### Auto-display all errors
 * The directive automatically shows all field errors:
 * ```html
 * <span fldErr></span>
 * ```
 *
 * ### Custom error template
 * Use content projection for custom error display:
 * ```html
 * <span fldErr>
 *   @if (emailField.errors().length > 0) {
 *     Custom error: {{ emailField.errors()[0].message }}
 *   }
 * </span>
 * ```
 *
 * ### Show specific error
 * Filter by error kind:
 * ```html
 * <span fldErr="required">This field is required</span>
 * <span fldErr="email">Please enter a valid email</span>
 * ```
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
    // Only visible when errors should be shown
    '[attr.aria-hidden]': 'ariaHiddenAttr()',
    '[style.display]': 'displayStyle()',
    // CSS hooks
    '[attr.data-visible]': 'visible() || null',
  },
})
export class FldErr<T> extends Base<FldErr<T>> {
  /** @internal Reference to the parent field root. */
  protected readonly fldRt = inject<Fdr<T>>(Fdr);

  /**
   * Optional error kind filter.
   * When specified, only shows this error if the field has an error of this kind.
   */
  readonly fldErr = input<string>('');

  /** The generated error container ID. */
  readonly errorId = computed(() => this.fldRt.errorId());

  /** The current state of the field. */
  readonly state = computed(() => this.fldRt.state());

  /** All validation errors from the field. */
  readonly errors = computed(() => this.state().errors());

  /** Whether errors should be shown (invalid + touched). */
  readonly showErrors = computed(() => this.fldRt.showErrors());

  /**
   * Filtered errors based on the optional kind filter.
   */
  readonly filteredErrors = computed(() => {
    const kind = this.fldErr();
    const allErrors = this.errors();

    if (!kind) {
      return allErrors;
    }
    return allErrors.filter((e) => e.kind === kind);
  });

  /**
   * Whether this error directive should be visible.
   * True when errors should be shown AND there are matching errors.
   */
  readonly visible = computed(() => {
    return this.showErrors() && this.filteredErrors().length > 0;
  });

  /**
   * aria-hidden attribute - hide from AT when not visible.
   */
  readonly ariaHiddenAttr = computed(() => {
    return this.visible() ? null : 'true';
  });

  /**
   * CSS display style to visually hide when not visible.
   */
  readonly displayStyle = computed(() => {
    return this.visible() ? null : 'none';
  });

  /**
   * Error messages from filtered errors.
   * Useful for rendering in templates.
   */
  readonly messages = computed(() => {
    return this.filteredErrors()
      .map((e) => e.message)
      .filter((m): m is string => !!m);
  });

  /**
   * First error message (convenience accessor).
   */
  readonly firstMessage = computed(() => this.messages()[0] ?? null);
}
