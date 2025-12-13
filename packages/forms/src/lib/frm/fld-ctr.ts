import { computed, contentChild, contentChildren, Directive, forwardRef } from '@angular/core';
import { Base } from '@terse-ui/core';
import { Fld } from './fld';
import { FldErr } from './fld-err';
import { FldHint } from './fld-hint';
import { FldLbl } from './fld-lbl';

/**
 * A terse-ui form field controller directive.
 *
 * Acts as the orchestrator for a form field, connecting the label, input,
 * error messages, and hint text with proper ARIA relationships.
 *
 * ## A11y Features
 * - Generates unique IDs for the field, errors, and hints
 * - Provides `aria-describedby` values to child directives
 * - Coordinates state between label and field
 *
 * @example
 * ```html
 * <div fldCtr>
 *   <label fldLbl>Username</label>
 *   <input [field]="form.username" fld />
 *   <span fldHint>Choose a unique username</span>
 *   <span fldErr></span>
 * </div>
 * ```
 */
@Directive({
  selector: '[fldCtr]',
  host: {
    '[id]': 'fdrId()',
  },
})
export class FldCtr<T = unknown> extends Base {
  /** @internal Query for the field directive. */
  protected readonly fld = contentChild.required<Fld<T>>(forwardRef(() => Fld));

  /** Query for the optional label directive. */
  readonly fldLbl = contentChild<FldLbl<T>>(forwardRef(() => FldLbl));

  /** Query for all error directives. */
  readonly fldErrs = contentChildren<FldErr<T>>(
    forwardRef(() => FldErr),
    { descendants: true },
  );

  /** Query for all hint directives. */
  readonly fldHints = contentChildren<FldHint<T>>(
    forwardRef(() => FldHint),
    { descendants: true },
  );

  /** The field name from Angular Signal Forms. */
  readonly fieldName = computed(() => this.fld().fieldName());

  readonly fdrId = computed(() => `${this.fieldName()}.fldCtr`);

  /** The field tree node for this field. */
  readonly field = computed(() => this.fld().field());

  /** Same as the field name. */
  readonly fieldId = computed(() => this.field().name());

  /** The current state of the field. */
  readonly state = computed(() => this.fld().state());

  /** The current value of the field. */
  readonly value = computed(() => this.state().value());

  /** Whether the field is currently invalid. */
  readonly invalid = computed(() => this.state().invalid());

  /** Whether the field is currently valid. */
  readonly valid = computed(() => this.state().valid());

  /** Whether the field has been touched (focused and blurred). */
  readonly touched = computed(() => this.state().touched());

  /** Whether the field has been modified by the user. */
  readonly dirty = computed(() => this.state().dirty());

  /** Whether the field is disabled. */
  readonly disabled = computed(() => this.state().disabled());

  /** Whether the field is readonly. */
  readonly readonly = computed(() => this.state().readonly());

  /** All validation errors for this field. */
  readonly errors = computed(() => this.state().errors());

  /** All validation errors that should be shown. */
  readonly shownFldErrs = computed(() => this.fldErrs().filter((err) => err.show()));

  /**
   * Whether to show errors - typically when invalid AND touched.
   * This prevents showing errors before the user has interacted with the field.
   */
  readonly anyShownErrors = computed(() => this.fldErrs().some((err) => err.show()));

  /**
   * Computed `aria-describedby` value that combines hint and error IDs.
   * Only includes error ID when errors should be shown.
   */
  readonly ariaDescribedBy = computed(() => {
    const ids: string[] = [];

    // Always include hint if present
    if (this.fldHints().length > 0) {
      ids.push(this.fldHints().map((hint) => hint.hintId()).join(' '));
    }

    // Only include error ID when errors are visible
    if (this.anyShownErrors()) {
      ids.push(this.shownFldErrs().map((err) => err.errorId()).join(' '));
    }

    return ids.length > 0 ? ids.join(' ') : null;
  });
}
