import { computed, Directive, inject, input } from '@angular/core';
import { Field } from '@angular/forms/signals';
import { Base } from '@terse-ui/core';
import { FldCtr } from './fld-ctr';

/**
 * A terse-ui form field directive.
 *
 * Extends the Angular Signal Forms {@link Field} directive with comprehensive
 * accessibility attributes and state management.
 *
 * ## A11y Features
 * - `id` - Unique identifier for label association
 * - `aria-invalid` - Indicates validation errors (only when touched)
 * - `aria-describedby` - Links to hints and error messages
 * - `aria-required` - Indicates required fields
 * - `aria-disabled` - Indicates disabled state for non-native elements
 *
 * ## CSS Hooks
 * The directive adds data attributes for styling:
 * - `[data-touched]` - Field has been focused and blurred
 * - `[data-dirty]` - Field value has been modified
 * - `[data-valid]` - Field passes all validation
 * - `[data-invalid]` - Field has validation errors
 *
 * @example
 * ```html
 * <input [field]="form.email" fld />
 * ```
 *
 * @example Custom element with proper a11y
 * ```html
 * <div [field]="form.rating" fld role="slider" tabindex="0">
 *   <!-- Custom rating component -->
 * </div>
 * ```
 *
 * @see https://www.w3.org/WAI/tutorials/forms/validation/ - W3C Form Validation Tutorial
 * @see https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-invalid
 */
@Directive({
  selector: '[field][fld]',
  host: {
    // Core identification
    '[id]': 'fieldId()',
    '[attr.name]': 'fieldName()',

    // A11y attributes
    '[attr.aria-invalid]': 'ariaInvalidAttr()',
    '[attr.aria-describedby]': 'ariaDescribedByAttr()',
    '[attr.aria-required]': 'ariaRequiredAttr()',
    '[attr.aria-disabled]': 'ariaDisabledAttr()',

    // CSS state hooks via data attributes
    '[attr.data-touched]': 'touched() || null',
    '[attr.data-dirty]': 'dirty() || null',
    '[attr.data-valid]': 'valid() || null',
    '[attr.data-invalid]': 'invalid() || null',
    '[attr.data-disabled]': 'disabled() || null',
    '[attr.data-readonly]': 'readonly() || null',
  },
})
export class Fld<T = unknown> extends Base {
  /** @internal The Angular Signal Forms Field directive instance. */
  private readonly _field = inject<Field<T>>(Field);

  /** Reference to the parent field controller. */
  readonly fldRt = inject<FldCtr<T>>(FldCtr);

  /** The field tree node. */
  readonly field = computed(() => this._field.field()());

  /** The current state of the field from Angular Signal Forms. */
  readonly state = computed(() => this._field.state());

  /** Reference to the label directive if present. */
  readonly fldLbl = computed(() => this.fldRt.fldLbl());

  // ─────────────────────────────────────────────────────────────────────────
  // Core State Accessors
  // ─────────────────────────────────────────────────────────────────────────

  /** The current value of the field. */
  readonly value = computed(() => this.state().value());

  /** Whether the field has been touched (focused and blurred). */
  readonly touched = computed(() => this.state().touched());

  /** Whether the field value has been modified. */
  readonly dirty = computed(() => this.state().dirty());

  /** Whether the field passes all validation rules. */
  readonly valid = computed(() => this.state().valid());

  /** Whether the field has validation errors. */
  readonly invalid = computed(() => this.state().invalid());

  /** Whether the field is disabled. */
  readonly disabled = computed(() => this.state().disabled());

  /** Whether the field is readonly. */
  readonly readonly = computed(() => this.state().readonly());

  /** Whether the field is hidden. */
  readonly hidden = computed(() => this.state().hidden());

  /** Whether async validation is pending. */
  readonly pending = computed(() => this.state().pending());

  /** All validation errors for this field. */
  readonly errors = computed(() => this.state().errors());

  // ─────────────────────────────────────────────────────────────────────────
  // ID Management
  // ─────────────────────────────────────────────────────────────────────────

  /** The unique ID for this field input element. */
  readonly fieldId = computed(() => this.fldRt.fieldId());

  /** The field name from Angular Signal Forms. */
  readonly fieldName = computed(() => this.state().name());

  // ─────────────────────────────────────────────────────────────────────────
  // A11y Computed Attributes
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Whether to allow explicit override of aria-invalid.
   * Defaults to null to use computed value.
   */
  readonly ariaInvalid = input<boolean | null>(null);

  /**
   * Computed `aria-invalid` attribute.
   *
   * Only set to "true" when the field is both invalid AND touched.
   * This prevents announcing errors before the user has interacted.
   *
   * @see https://www.w3.org/TR/wai-aria-1.2/#aria-invalid
   */
  readonly ariaInvalidAttr = computed(() => {
    // Allow explicit override
    if (this.ariaInvalid() != null) {
      return this.ariaInvalid() ? 'true' : null;
    }
    // Only show invalid state after user interaction
    return this.invalid() && this.touched() ? 'true' : null;
  });

  /**
   * Whether to allow explicit override of aria-describedby.
   * When set, this is appended to the auto-generated value.
   */
  readonly ariaDescribedBy = input<string | null>(null);

  /**
   * Computed `aria-describedby` attribute.
   *
   * Combines:
   * - Auto-generated hint IDs
   * - Auto-generated error IDs (when errors visible)
   * - Any explicitly provided IDs
   *
   * @see https://www.w3.org/TR/wai-aria-1.2/#aria-describedby
   */
  readonly ariaDescribedByAttr = computed(() => {
    const autoValue = this.fldRt.ariaDescribedBy();
    const explicitValue = this.ariaDescribedBy();

    if (autoValue && explicitValue) {
      return `${autoValue} ${explicitValue}`;
    }
    return autoValue ?? explicitValue ?? null;
  });

  /**
   * Whether to allow explicit override of aria-required.
   * Defaults to null to use computed value.
   */
  readonly ariaRequired = input<boolean | null>(null);

  /**
   * Computed `aria-required` attribute.
   *
   * Checks if the field has a 'required' validation error kind.
   * Can be explicitly overridden via input.
   *
   * @see https://www.w3.org/TR/wai-aria-1.2/#aria-required
   */
  readonly ariaRequiredAttr = computed(() => {
    // Allow explicit override
    if (this.ariaRequired() != null) {
      return this.ariaRequired() ? 'true' : null;
    }
    // Check if field has required validation - Angular Signal Forms
    // adds 'required' to error kinds when the required validator fails
    const errors = this.errors();
    const hasRequiredError = errors.some((e) => e.kind === 'required');
    // If it has a required error or if invalid on empty value, mark as required
    // For better UX, we detect required by checking if there's a required validator
    return hasRequiredError ? 'true' : null;
  });

  /**
   * Whether to allow explicit override of aria-disabled.
   * Defaults to null to use computed value.
   */
  readonly ariaDisabledInput = input<boolean | null>(null, { alias: 'ariaDisabled' });

  /**
   * Computed `aria-disabled` attribute.
   *
   * Set when the field is disabled. For native form elements, the browser
   * handles this, but for custom elements, we need to explicitly set it.
   *
   * @see https://www.w3.org/TR/wai-aria-1.2/#aria-disabled
   */
  readonly ariaDisabledAttr = computed(() => {
    // Allow explicit override
    if (this.ariaDisabledInput() != null) {
      return this.ariaDisabledInput() ? 'true' : null;
    }
    return this.disabled() ? 'true' : null;
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Utility Methods
  // ─────────────────────────────────────────────────────────────────────────

  /** Whether errors should be displayed (invalid + touched). */
  readonly anyShownErrors = computed(() => this.fldRt.anyShownErrors());
}
