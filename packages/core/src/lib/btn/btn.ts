import type { FocusOrigin } from '@angular/cdk/a11y';
import { FocusMonitor } from '@angular/cdk/a11y';
import {
  afterNextRender,
  computed,
  Directive,
  inject,
  input,
  isDevMode,
  model,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, fromEvent, map, merge } from 'rxjs';
import { Base } from '../base';

/**
 * Base class for accessible button components that can be applied to `<button>`, `<a>`, or
 * custom elements (e.g., `<div>`).
 *
 * This implementation follows WCAG 2.1 and WAI-ARIA best practices for button accessibility,
 * handling the different requirements for each element type.
 *
 * ## A11y Strategy by Element Type
 *
 * ### `<button>` elements
 * - Uses native `disabled` attribute (removes from tab order, prevents interaction)
 * - Only uses `aria-disabled` when `disabledInteractive` is enabled
 *
 * ### `<a>` (anchor) elements
 * - Uses `aria-disabled="true"` (native `disabled` is not valid HTML for anchors)
 * - Sets `tabindex="-1"` when disabled to remove from tab order
 * - Prevents click events via JavaScript
 *
 * ### Custom elements (`<div>`, `<span>`, etc.)
 * - Adds `role="button"` to convey button semantics
 * - Uses `aria-disabled="true"` for disabled state
 * - Sets `tabindex="0"` for keyboard focusability, `-1` when disabled
 * - Prevents click and keyboard (Enter/Space) events when disabled
 *
 * ## References
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/button/ - WAI-ARIA Button Pattern
 * @see https://www.w3.org/TR/wai-aria-1.2/#aria-disabled - ARIA aria-disabled specification
 * @see https://www.w3.org/TR/html52/disabled-elements.html - HTML disabled attribute
 * @see https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-disabled
 * @see https://www.a11yproject.com/posts/aria-disabled/ - A11y Project: aria-disabled guide
 */
@Directive({
  selector: '[btn]',
  host: {
    '[attr.role]': 'roleAttr()',
    '[attr.type]': 'typeAttr()',
    '[attr.tabindex]': 'tabIndexAttr()',
    '[attr.aria-disabled]': 'ariaDisabledAttr()',
    '[attr.disabled]': 'disabledAttr()',
  },
})
export class Btn extends Base {
  protected readonly focusMonitor = inject(FocusMonitor);
  private _setupFocusMonitor() {
    this.focusMonitor.monitor(this.elementRef, true);
    this.destroyRef.onDestroy(() => this.focusMonitor.stopMonitoring(this.elementRef));
  }

  /** Focuses the button. */
  focus(origin: FocusOrigin = 'program', options?: FocusOptions): void {
    if (origin) {
      this.focusMonitor.focusVia(this.elementRef.nativeElement, origin, options);
    } else {
      this.elementRef.nativeElement.focus(options);
    }
  }

  constructor() {
    super();
    afterNextRender({
      write: () => {
        this._setupRoleAttr();
        this._setupFocusMonitor();
      },
      read: isDevMode()
        ? () => {
            if (this.hasTagName('a') && !this.hasAttr('href')) {
              throw new Error('Anchor button must have an href or routerLink attribute');
            }
          }
        : undefined,
    });
  }

  readonly type = input<string | null>(this.getAttr('type'));
  readonly typeAttr = computed(() => {
    if (this.type() != null) {
      return this.type();
    }
    return 'button';
  });

  /**
   * Sets `role="button"` on non-semantic elements to convey button semantics to AT.
   *
   * - Native `<button>`: No role needed (implicit button role)
   * - `<a>` elements: No role needed (link role is appropriate for navigation)
   * - Other elements: Requires explicit `role="button"`
   *
   * @see https://www.w3.org/WAI/ARIA/apg/patterns/button/ - "A button can be implemented using
   *      the button role on any element that is not a button, such as a div or span."
   */
  readonly roleAttr = signal(this.getAttr('role'));
  private _setupRoleAttr() {
    this.roleAttr.update((initVal) => {
      if (initVal) {
        return initVal; // role already set
      }
      if (this.hasTagName('button')) {
        return null; // Native button - implicit role
      }
      if (this.hasTagName('a')) {
        // Anchor with href = link, anchor without href acting as button = button
        return this.hasAttr('href') ? null : 'button';
      }
      return 'button'; // div, span, etc.
    });
  }

  /**
   * Manages keyboard focusability based on element type and disabled state.
   *
   * - `<button>`: Defers to native behavior (no explicit tabindex)
   * - `<a>`: Sets `-1` when disabled to remove from tab order
   * - Custom elements: Sets `0` to make focusable (required for role="button"),
   *   or `-1` when disabled
   *
   * When `disabledInteractive` is true, maintains focusability for all element types.
   *
   * @see https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#keyboardnavigationinsidecomponents
   * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/tabindex
   */
  readonly tabIndex = input<number | null>(null);

  protected readonly tabIndexAttr = computed(() => {
    if (this.hasTagName('button')) {
      return this.tabIndex(); // Buttons handle their own tabindex
    }
    if (this.disabled() && !this.disabledInteractive()) {
      return -1; // Remove from tab order when disabled
    }
    // For anchors/divs, use provided tabIndex or default to 0 for focusability
    return this.tabIndex() ?? (this.hasTagName('a') ? null : 0);
  });

  /**
   * Sets `aria-disabled` to communicate disabled state to assistive technologies.
   *
   * - `<button>`: Only set when `disabledInteractive` is true (native `disabled` is preferred)
   * - `<a>` and custom elements: Always set when disabled (no native disabled support)
   *
   * Unlike native `disabled`, `aria-disabled` keeps the element in the accessibility tree
   * and allows users to discover disabled controls.
   *
   * @see https://www.w3.org/TR/wai-aria-1.2/#aria-disabled - "Indicates that the element is
   *      perceivable but disabled, so it is not editable or otherwise operable."
   * @see https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-disabled
   */
  readonly ariaDisabled = input<boolean | null>(null);

  readonly ariaDisabledAttr = computed(() => {
    if (this.ariaDisabled() != null) {
      return this.ariaDisabled();
    }
    if (!this.hasTagName('button')) {
      return this.disabled() || null;
    }
    return this.disabled() && this.disabledInteractive() ? true : null;
  });

  /** Whether the button is disabled. */
  readonly disabled = model(false);

  /**
   * When true, keeps the button focusable and in the tab order even when disabled.
   * This is useful for showing tooltips or other explanatory content on disabled buttons.
   *
   * For `<button>` elements: Uses `aria-disabled` instead of native `disabled`.
   * For other elements: Keeps `tabindex="0"` instead of setting to `-1`.
   *
   * @see https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#focusabilityofdisabledcontrols
   */
  readonly disabledInteractive = input(false);

  /**
   * Sets the native HTML `disabled` attribute on `<button>` elements only.
   *
   * The native `disabled` attribute:
   * - Prevents the element from receiving focus
   * - Prevents click and keyboard events
   * - Applies default browser styling for disabled state
   * - Removes the element from the tab order
   *
   * Not set when `disabledInteractive` is true to keep the button focusable.
   * Not valid HTML for `<a>` or custom elements.
   *
   * @see https://html.spec.whatwg.org/multipage/form-elements.html#attr-button-disabled
   * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/disabled
   */
  readonly disabledAttr = computed(() => {
    if (!this.hasTagName('button')) {
      return null;
    }
    return this.disabledInteractive() || !this.disabled() ? null : true;
  });

  /**
   * Prevents click interaction when the element is disabled.
   *
   * Required for `<a>` and custom elements since they don't support native `disabled`.
   * Uses `stopImmediatePropagation()` to prevent other event handlers on the same element.
   *
   * @see https://www.w3.org/WAI/ARIA/apg/patterns/button/ - "When disabled, the button is
   *      not focusable and not responsive to user input."
   */
  readonly handleClick = toSignal(
    fromEvent<MouseEvent>(this.elementRef.nativeElement, 'click').pipe(
      filter((event) => {
        if (this.disabled()) {
          event.preventDefault();
          event.stopImmediatePropagation();
          return false;
        }
        return true;
      }),
    ),
  );

  /**
   * Prevents keyboard activation (Enter/Space) when the element is disabled.
   *
   * Elements with `role="button"` must respond to both Enter and Space keys.
   * When disabled, these key presses should be blocked.
   *
   * @see https://www.w3.org/WAI/ARIA/apg/patterns/button/#keyboardinteraction
   *      - "Space: Activates the button."
   *      - "Enter: Activates the button."
   */
  readonly handleKeyDown = toSignal(
    fromEvent<KeyboardEvent>(this.elementRef.nativeElement, 'keydown').pipe(
      filter((event) => {
        if (this.disabled() && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          event.stopImmediatePropagation();
          return false;
        }
        return true;
      }),
    ),
  );

  /** Whether the button is hovered. Does not report hover if fully disabled (non-interactive) */
  readonly hovered = toSignal(
    merge(
      fromEvent(this.elementRef.nativeElement, 'mouseenter').pipe(map(() => true)),
      fromEvent(this.elementRef.nativeElement, 'mouseleave').pipe(map(() => false)),
    ).pipe(
      map((isHovered) => {
        if (this.disabled() && !this.disabledInteractive()) {
          return false;
        }
        return isHovered;
      }),
    ),
    { initialValue: false },
  );
}
