# @terse-ui/core

> Core primitives for building accessible Angular applications.

[![npm](https://img.shields.io/npm/v/@terse-ui/core?style=flat-square)](https://www.npmjs.com/package/@terse-ui/core)
[![Angular](https://img.shields.io/badge/Angular-21+-DD0031?style=flat-square)](https://angular.dev)

---

## Overview

`@terse-ui/core` provides the foundational building blocks for terse-ui:

- **`Base`** — The base directive class all terse-ui components extend
- **`Btn`** — An accessible button directive for any element
- **`cn`** — Utility for merging Tailwind classes (powered by clsx + tailwind-merge)

These primitives handle the complex accessibility patterns so you don't have to.

---

## Installation

```bash
npm install @terse-ui/core
```

---

## Base Directive

The `Base` class is the foundation of all terse-ui components. It provides:

### Automatic Test IDs (Dev Mode Only)

In development, all components get predictable `data-testid` attributes:

```html
<!-- Rendered output in dev mode -->
<button btn id="save-btn" data-testid="Btn:save-btn">Save</button>
<div fdr data-testid="Fdr:3">...</div>
```

**Pattern:** `DirectiveName:element-id-or-counter`

```typescript
// Use in tests
screen.getByTestId('Btn:save-btn');
screen.getAllByRole('[data-testid^="Fld:"]');
```

### Inherited Utilities

All terse-ui directives have access to:

```typescript
class Base<T> {
  elementRef: ElementRef<HTMLElement>; // Native element access
  injector: Injector; // Angular injector
  renderer: Renderer2; // Angular renderer
  destroyRef: DestroyRef; // Cleanup hook

  // Utility methods
  protected getAttr(attr: string): string | null;
  protected hasAttr(attr: string): boolean;
  protected hasTagName(tagName: string): boolean;
}
```

### Configurable Styling

Extend and configure base styles for your design system:

```typescript
import { provideBaseCfg, Btn } from '@terse-ui/core';

// In your providers
provideBaseCfg(Btn, () => ({
  styles: {
    base: 'rounded px-4 py-2 font-medium transition-colors',
    dynamic: {
      'cursor-not-allowed opacity-50': (btn) => btn.disabled(),
      'bg-blue-500 text-white': (btn) => !btn.disabled(),
    },
  },
}));
```

---

## Btn Directive

An accessible button primitive that works on `<button>`, `<a>`, or any element.

### Basic Usage

```html
<!-- Native button (recommended) -->
<button btn>Click me</button>

<!-- Anchor as button -->
<a btn href="/dashboard">Go to Dashboard</a>

<!-- Custom element as button -->
<div btn>Custom Button</div>
```

### Accessibility Handling by Element Type

| Element       | `role`             | `tabindex`      | `disabled`        | Keyboard    |
| ------------- | ------------------ | --------------- | ----------------- | ----------- |
| `<button>`    | Native             | Native          | Native `disabled` | Native      |
| `<a>`         | `link` or `button` | Managed         | `aria-disabled`   | Managed     |
| `<div>`, etc. | `button`           | `0` (focusable) | `aria-disabled`   | Enter/Space |

### Disabled States

```html
<!-- Fully disabled (not focusable) -->
<button btn [disabled]="true">Disabled</button>

<!-- Disabled but focusable (for tooltips) -->
<button btn [disabled]="true" [disabledInteractive]="true">Hover for why this is disabled</button>
```

### API

| Input                 | Type              | Default | Description                     |
| --------------------- | ----------------- | ------- | ------------------------------- |
| `disabled`            | `boolean`         | `false` | Disables the button             |
| `disabledInteractive` | `boolean`         | `false` | Keeps disabled button focusable |
| `tabIndex`            | `number \| null`  | `null`  | Override tabindex               |
| `ariaDisabled`        | `boolean \| null` | `null`  | Override aria-disabled          |

| Signal          | Type                    | Description                             |
| --------------- | ----------------------- | --------------------------------------- |
| `hovered`       | `Signal<boolean>`       | Whether button is hovered               |
| `handleClick`   | `Signal<MouseEvent>`    | Click events (filtered when disabled)   |
| `handleKeyDown` | `Signal<KeyboardEvent>` | Keydown events (filtered when disabled) |

| Method                     | Description                       |
| -------------------------- | --------------------------------- |
| `focus(origin?, options?)` | Focus the button programmatically |

### Accessibility Features

- ✅ `role="button"` on non-semantic elements
- ✅ Keyboard activation (Enter/Space) on custom elements
- ✅ Click prevention when disabled
- ✅ Focus management via `FocusMonitor`
- ✅ `aria-disabled` for screen reader announcements

---

## cn Utility & Pipe

Merge class names with Tailwind conflict resolution:

```typescript
import { cn } from '@terse-ui/core';

// Merge classes
cn('px-2 py-1', 'px-4') // → 'py-1 px-4'

// Conditional classes
cn('btn', {
  'btn-primary': isPrimary,
  'btn-disabled': isDisabled,
})

// In templates (pipe)
<div [class]="'base-class' | cn : conditionalClass : anotherClass">
```

---

## Extending Base

Create your own accessible primitives:

```typescript
import { Directive, computed, input } from '@angular/core';
import { Base } from '@terse-ui/core';

@Directive({
  selector: '[mySwitch]',
  host: {
    role: 'switch',
    '[attr.aria-checked]': 'checked()',
    '[tabindex]': '0',
    '(click)': 'toggle()',
    '(keydown.space)': 'toggle(); $event.preventDefault()',
  },
})
export class MySwitch extends Base<MySwitch> {
  readonly checked = input(false);

  toggle() {
    // Toggle logic
  }
}
```

---

## Testing

```bash
pnpm test:core
```

```typescript
// Test your components with predictable selectors
import { render } from '@testing-library/angular';
import { Btn } from '@terse-ui/core';

const { getByTestId } = await render(`
  <button btn id="save">Save</button>
`);

// In dev mode, data-testid is auto-generated
const button = getByTestId('Btn:save');
expect(button).toHaveAttribute('role', undefined); // Native button, no role needed
```

---

## Bundle Size

`@terse-ui/core` is designed to be lightweight:

- Tree-shakeable — Only import what you use
- No external CSS — Zero styling overhead
- Minimal dependencies — Just `clsx` and `tailwind-merge`

---

## Related

- [@terse-ui/forms](../forms) — Accessible form components
- [Angular CDK a11y](https://material.angular.io/cdk/a11y) — Focus management utilities

---

## License

MIT
