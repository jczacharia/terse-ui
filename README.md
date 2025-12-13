# terse-ui

> **Accessible. Unstyled. Terse.** — The headless UI primitives library for Angular.

[![Angular](https://img.shields.io/badge/Angular-21+-DD0031?style=flat-square&logo=angular)](https://angular.dev)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)
[![A11y](https://img.shields.io/badge/WCAG-2.1_AA-green?style=flat-square)](https://www.w3.org/WAI/WCAG21/quickref/)

---

## Why terse-ui?

Building accessible web applications shouldn't require a PhD in ARIA specifications. And you shouldn't have to fight against opinionated styling when you have your own design system.

**terse-ui** gives you the building blocks — not the building. We handle the complex accessibility patterns, keyboard navigation, and ARIA attributes so you can focus on what makes your app unique.

```html
<!-- That's it. Accessible button with custom styling. -->
<button btn class="my-fancy-button">Click me</button>

<!-- Full a11y form with zero configuration -->
<form [frm]="loginForm">
  <div fldCtr>
    <label fldLbl>Email</label>
    <input [field]="loginForm.email" fld />
    <span fldHint>We'll never share your email</span>
    <span fldErr></span>
  </div>
</form>
```

---

## Philosophy

### 🎯 Terse by Design

Every API is crafted for minimal ceremony. Short selectors. Sensible defaults. No boilerplate.

```html
<!-- terse-ui -->
<button btn>Save</button>

<!-- vs. the typical approach -->
<button
  type="button"
  role="button"
  tabindex="0"
  [attr.aria-disabled]="isDisabled"
  (keydown.enter)="onClick($event)"
  (keydown.space)="onClick($event)"
>
  Save
</button>
```

### ♿ Accessibility First

Every component follows [WAI-ARIA](https://www.w3.org/WAI/ARIA/apg/) best practices out of the box:

- **Semantic HTML** — Uses the right elements for the right job
- **Keyboard Navigation** — Full keyboard support, focus management
- **Screen Readers** — Proper ARIA attributes, live regions, announcements
- **WCAG 2.1 AA** — Meets accessibility guidelines by default

### 🎨 Completely Unstyled

Zero CSS. Zero opinions. Your design system, your rules.

We provide data attributes for state-based styling:

```css
/* Style your own way */
[data-invalid] {
  border-color: red;
}
[data-touched][data-valid] {
  border-color: green;
}
[data-disabled] {
  opacity: 0.5;
}
```

### 🚀 Angular 21+ & Signal Forms

Built for modern Angular with:

- **Standalone components** — No NgModules required
- **Signal-based state** — Reactive, fine-grained updates
- **Angular Signal Forms** — First-class support for the new forms API
- **OnPush ready** — Optimized for performance

---

## Packages

| Package                               | Description                                              |
| ------------------------------------- | -------------------------------------------------------- |
| [`@terse-ui/core`](./packages/core)   | Core primitives: buttons, base directive, utilities      |
| [`@terse-ui/forms`](./packages/forms) | Accessible form components built on Angular Signal Forms |

---

## Quick Start

```bash
# Install the packages you need
npm install @terse-ui/core @terse-ui/forms
```

```typescript
import { Btn } from '@terse-ui/core';
import { Frm, FldCtr, FldLbl, Fld, FldErr, FldHint } from '@terse-ui/forms';

@Component({
  imports: [Btn, Frm, FldCtr, FldLbl, Fld, FldErr, FldHint],
  template: `
    <form [frm]="loginForm">
      <div fldCtr>
        <label fldLbl>Email</label>
        <input type="email" [field]="loginForm.email" fld />
        <span fldHint>Enter your work email</span>
        <span fldErr></span>
      </div>

      <button btn type="submit" [disabled]="loginForm().invalid()">Sign In</button>
    </form>
  `,
})
export class LoginComponent {
  model = signal({ email: '' });
  loginForm = form(this.model, (schema) => {
    required(schema.email);
    email(schema.email);
  });
}
```

---

## Features at a Glance

### 🔘 Buttons (`@terse-ui/core`)

```html
<!-- Works on any element -->
<button btn>Native button</button>
<a btn href="/page">Link button</a>
<div btn>Custom element button</div>

<!-- Accessible disabled states -->
<button btn [disabled]="true">Disabled</button>
<button btn [disabled]="true" [disabledInteractive]="true">
  Focusable when disabled (for tooltips)
</button>
```

### 📝 Forms (`@terse-ui/forms`)

```html
<form [frm]="userForm">
  <!-- Each field controller orchestrates a11y relationships -->
  <div fldCtr>
    <!-- Label auto-links to input via for/id -->
    <label fldLbl>Username</label>

    <!-- Input gets aria-invalid, aria-describedby, aria-required -->
    <input [field]="userForm.username" fld />

    <!-- Hints are always visible, linked via aria-describedby -->
    <span fldHint>Choose a unique username</span>

    <!-- Errors appear after touch, announced via role="alert" -->
    <span fldErr></span>

    <!-- Or show specific errors -->
    <span fldErr="required">Username is required</span>
    <span fldErr="minLength">At least 3 characters</span>
  </div>
</form>
```

### 🧪 Testing Support

In development mode, all terse-ui components get predictable `data-testid` attributes:

```typescript
// Pattern: DirectiveName:element-id-or-counter
getByTestId('Fld:fldCtr-1-field');
getByTestId('Btn:submit-button');

// Select all instances of a directive
queryAll('[data-testid^="Fld:"]');
```

---

## Comparison

| Feature              | terse-ui | Angular Material | PrimeNG     |
| -------------------- | -------- | ---------------- | ----------- |
| Unstyled/Headless    | ✅       | ❌               | ❌          |
| Signal Forms Support | ✅       | ❌               | ❌          |
| Bundle Size          | Tiny     | Large            | Large       |
| A11y Built-in        | ✅       | ✅               | Partial     |
| Learning Curve       | Minimal  | Moderate         | Moderate    |
| Customization        | Complete | Theme-based      | Theme-based |

---

## Inspired By

- [Radix UI](https://radix-ui.com) — Unstyled, accessible React primitives
- [Headless UI](https://headlessui.com) — Completely unstyled components
- [Angular CDK](https://material.angular.io/cdk) — Low-level Angular utilities
- [React Aria](https://react-spectrum.adobe.com/react-aria/) — Adobe's accessibility hooks

---

## Development

```bash
# Install dependencies
pnpm install

# Run tests
pnpm test:core
pnpm test:forms

# Build libraries
ng build @terse-ui/core
ng build @terse-ui/forms
```

---

## Contributing

We welcome contributions! Whether it's:

- 🐛 Bug reports
- 💡 Feature requests
- 📖 Documentation improvements
- 🔧 Code contributions

Please read our contributing guidelines before submitting a PR.

---

## License

MIT © terse-ui contributors

---

<p align="center">
  <strong>Build accessible Angular apps without the complexity.</strong>
  <br>
  <a href="./packages/core">Core Docs</a> · 
  <a href="./packages/forms">Forms Docs</a> · 
  <a href="https://github.com/jczacharia/terse-ui/issues">Report Bug</a>
</p>
