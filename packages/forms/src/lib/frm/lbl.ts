import { computed, Directive, inject } from '@angular/core';
import { Base } from '@terse-ui/core';
import { Fdr } from './fdr';

/**
 * A terse-ui form field label directive.
 *
 * Automatically associates with the field input via `for` attribute.
 *
 * ## A11y Features
 * - Sets `for` attribute to match field's `id`
 * - Provides visual and programmatic label association
 *
 * @example
 * ```html
 * <label lbl>Email Address</label>
 * ```
 *
 * @see https://www.w3.org/WAI/tutorials/forms/labels/ - W3C Form Labels Tutorial
 */
@Directive({
  selector: 'label[lbl]',
  host: {
    '[attr.for]': 'fieldId()',
  },
})
export class Lbl<T = unknown> extends Base {
  /** @internal Reference to the parent field root. */
  protected readonly fldRt = inject<Fdr<T>>(Fdr);

  /** The generated field ID to use for the `for` attribute. */
  readonly fieldId = computed(() => this.fldRt.fieldId());

  /** The field tree node. */
  readonly field = computed(() => this.fldRt.field());

  /** The current state of the field. */
  readonly state = computed(() => this.fldRt.state());

  /** The current value of the field. */
  readonly value = computed(() => this.state().value());
}
