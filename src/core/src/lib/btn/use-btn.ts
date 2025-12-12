// import { FocusMonitor } from '@angular/cdk/a11y';
// import {
//   afterNextRender,
//   computed,
//   DestroyRef,
//   ElementRef,
//   inject,
//   type Injector,
//   Renderer2,
//   runInInjectionContext,
// } from '@angular/core';
// import { assertInjector } from 'ngxtension/assert-injector';
// import type { AnyInput } from '../common';
// import { linkedHostBinding } from '../hb';

// export function useBtn<
//   TDir extends {
//     disabled: AnyInput<boolean>;
//     disabledInteractive: AnyInput<boolean>;
//   },
// >({ disabled, disabledInteractive }: TDir, { injector }: { injector?: Injector } = {}) {
//   injector = assertInjector(useBtn, injector);

//   runInInjectionContext(injector, () => {
//     const elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
//     const renderer = inject(Renderer2);
//     const element = elementRef.nativeElement;
//     const isButton = element.tagName.toLowerCase() === 'button';
//     const isAnchor = element.tagName.toLowerCase() === 'a';
//     const hasRouterLink = element.hasAttribute('routerLink');
//     const hasHref = element.hasAttribute('href');
//     const needsButtonRole = !isButton && !(isAnchor && (hasRouterLink || hasHref));

//     const destroyRef = inject(DestroyRef);
//     const focusMonitor = inject(FocusMonitor);
//     afterNextRender(() => {
//       focusMonitor.monitor(element, true);
//     });
//     destroyRef.onDestroy(() => {
//       focusMonitor.stopMonitoring(element);
//     });

//     linkedHostBinding('attr.role').set(
//       isButton ? null : isAnchor && (hasRouterLink || hasHref) ? null : 'button',
//     );

//     linkedHostBinding('attr.tabindex', (tabIndexAttr) =>
//       computed(() => {
//         if (isAnchor) {
//           return disabled() && !disabledInteractive() ? -1 : tabIndexAttr;
//         }
//         return tabIndexAttr;
//       }),
//     );

//     linkedHostBinding('attr.aria-disabled', (ariaDisabledAttr) =>
//       computed(() => {
//         if (ariaDisabledAttr) {
//           return ariaDisabledAttr;
//         }

//         if (isAnchor) {
//           return disabled() || null;
//         }

//         return disabled() && disabledInteractive() ? true : null;
//       }),
//     );

//     linkedHostBinding('attr.disabled', () =>
//       computed(() => (disabledInteractive() || !disabled() ? null : true)),
//     );

//     renderer.listen(element, 'click', (evt) => {
//       if (disabled()) {
//         evt.preventDefault();
//         evt.stopPropagation();
//       }
//     });
//   });
// }
