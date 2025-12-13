import {
  booleanAttribute,
  computed,
  contentChildren,
  Directive,
  effect,
  input,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FieldTree } from '@angular/forms/signals';
import { Base, Btn } from '@terse-ui/core';
import { fromEvent } from 'rxjs';
import { tap } from 'rxjs/operators';

/**
 * A terse-ui form directive.
 *
 * Wraps Angular Signal Forms to provide a terse, accessible form API.
 *
 * @example
 * ```html
 * <form [frm]="loginForm">
 *   <div fldCtr>
 *     <label fldLbl>Email</label>
 *     <input [field]="loginForm.email" fld />
 *     <span fldHint>We'll never share your email</span>
 *     <span fldErr></span>
 *   </div>
 * </form>
 * ```
 */
@Directive({
  selector: 'form[frm]',
})
export class Frm<T = unknown> extends Base {
  /** The Angular Signal Forms field tree to bind to this form. */
  readonly frm = input.required<FieldTree<T>>();

  /** The current state of the form. */
  readonly state = computed(() => this.frm()());

  /** The current value of the form. */
  readonly value = computed(() => this.state().value());

  /** Whether the form is valid. */
  readonly valid = computed(() => this.state().valid());

  /** Whether the form is invalid. */
  readonly invalid = computed(() => this.state().invalid());

  /** Whether the form has been touched. */
  readonly touched = computed(() => this.state().touched());

  /** Whether the form has been modified. */
  readonly dirty = computed(() => this.state().dirty());

  /**
   * Whether to automatically disable the submit button when the form is invalid.
   * If true, and a [btn] is present as a content child with type="submit",
   * the button will be disabled when the form is invalid.
   * This is useful to prevent users from submitting the form if it is invalid.
   *
   * @example
   * ```html
   * <form [frm]="loginForm" autoDisableSubmitBtn>
   *   <button btn type="submit">Login</button>
   * </form>
   * ```
   */
  readonly autoDisableSubmitBtn = input(true, { transform: booleanAttribute });

  readonly btns = contentChildren(Btn, { descendants: true });
  readonly submitBtn = computed(() => this.btns().find((btn) => btn.type() === 'submit'));
  readonly resetBtn = computed(() => this.btns().find((btn) => btn.type() === 'reset'));

  protected readonly shouldDisableSubmitBtn = computed(
    () => this.autoDisableSubmitBtn() && this.invalid(),
  );

  constructor() {
    super();

    effect(() => {
      const shouldDisableSubmitBtn = this.shouldDisableSubmitBtn();
      untracked(() => {
        this.submitBtn()?.disabled.set(shouldDisableSubmitBtn);
      });
    });
  }

  /** Emits when the form is submitted. Prevents default submission. */
  readonly handleSubmit = toSignal(
    fromEvent<SubmitEvent>(this.elementRef.nativeElement, 'submit').pipe(
      tap((event) => event.preventDefault()),
    ),
  );

  /** Emits when the form is reset. Prevents default reset behavior. */
  readonly handleReset = toSignal(
    fromEvent<Event>(this.elementRef.nativeElement, 'reset').pipe(
      tap((event) => event.preventDefault()),
    ),
  );
}
