import {
  computed,
  contentChild,
  Directive,
  effect,
  forwardRef,
  inject,
  input,
} from '@angular/core';
import { Field, FieldTree } from '@angular/forms/signals';
import { Base } from '@terse-ui/core';

/**
 * A terse-ui form directive.
 */
@Directive({
  selector: 'form[frm]',
})
export class Frm<T> extends Base<Frm<T>> {
  readonly frm = input.required<FieldTree<T>>();
  readonly state = computed(() => this.frm()());
  readonly value = computed(() => this.state().value());
}

/**
 * A terse-ui form field root directive.
 */
@Directive({
  selector: '[fdr]',
})
export class FdR<T> extends Base<FdR<T>> {
  protected readonly fld = contentChild.required<Fld<T>>(forwardRef(() => Fld));
  readonly lbl = contentChild<Lbl<T>>(forwardRef(() => Lbl));
  readonly field = computed(() => this.fld().field());
  readonly state = computed(() => this.fld().state());
  readonly value = computed(() => this.state().value());
}

/**
 * A terse-ui form field label directive.
 */
@Directive({
  selector: 'label[lbl]',
  host: {
    '[for]': 'state().name()',
  },
})
export class Lbl<T> extends Base<Lbl<T>> {
  protected readonly fldRt = inject<FdR<T>>(FdR);
  readonly field = computed(() => this.fldRt.field());
  readonly state = computed(() => this.fldRt.state());
  readonly value = computed(() => this.state().value());
}

/**
 * A terse-ui form field directive that extends the Angular signal forms {@link Field} directive.
 */
@Directive({
  selector: '[field][fld]',
  host: {
    '[id]': 'state().name()',
  },
})
export class Fld<T> extends Base<Fld<T>> {
  private readonly _field = inject<Field<T>>(Field);
  readonly fldRt = inject<FdR<T>>(FdR);
  readonly field = computed(() => this._field.field()());
  readonly state = computed(() => this._field.state());
  readonly lbl = computed(() => this.fldRt.lbl());
  readonly value = computed(() => this.state().value());

  constructor() {
    super();
    effect(() => {
      console.log(this.state().value());
    });
  }
}
