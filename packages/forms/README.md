# @terse-ui/forms

> Accessible form components for Angular Signal Forms.

[![npm](https://img.shields.io/npm/v/@terse-ui/forms?style=flat-square)](https://www.npmjs.com/package/@terse-ui/forms)
[![Angular](https://img.shields.io/badge/Angular-21+-DD0031?style=flat-square)](https://angular.dev)
[![Signal Forms](https://img.shields.io/badge/Signal_Forms-✓-green?style=flat-square)](https://angular.dev/guide/forms/signals)

---

## Overview

`@terse-ui/forms` provides accessible, unstyled form primitives built on Angular's new Signal Forms API. Every directive handles complex ARIA patterns automatically — proper labeling, error announcements, validation states, and more.

**Zero configuration. Full accessibility. Your styles.**

```html
<form [frm]="loginForm">
  <div fldCtr>
    <label fldLbl>Email</label>
    <input type="email" [field]="loginForm.email" fld />
    <span fldHint>We'll never share your email</span>
    @for (error of loginForm.email().errors(); track $index) {
      <span [fldErr]="error">{{ error.message }}</span>
    }
  </div>
</form>
```

**What this generates (when touched + invalid):**

```html
<form>
  <div>
    <label for="fldCtr-1-field">Email</label>
    <input
      type="email"
      id="fldCtr-1-field"
      name="email"
      aria-invalid="true"
      aria-required="true"
      aria-describedby="fldCtr-1-hint fldCtr-1-error"
      data-touched="true"
      data-invalid="true"
    />
    <span id="fldCtr-1-hint">We'll never share your email</span>
    <span id="fldCtr-1-error" role="alert" aria-atomic="true"> Email is required </span>
  </div>
</form>
```

---

## Installation

```bash
npm install @terse-ui/forms @terse-ui/core
```

---

## Quick Start

```typescript
import { Component, signal } from '@angular/core';
import { Field, form, required, email } from '@angular/forms/signals';
import { Frm, FldCtr, FldLbl, Fld, FldErr, FldHint } from '@terse-ui/forms';

@Component({
  imports: [Frm, FldCtr, FldLbl, Fld, FldErr, FldHint, Field],
  template: `
    <form [frm]="loginForm">
      <div fldCtr>
        <label fldLbl>Email</label>
        <input type="email" [field]="loginForm.email" fld />
        <span fldHint>Enter your work email</span>
        @for (error of loginForm.email().errors(); track $index) {
          <span [fldErr]="error">{{ error.message }}</span>
        }
      </div>

      <div fldCtr>
        <label fldLbl>Password</label>
        <input type="password" [field]="loginForm.password" fld />
        @for (error of loginForm.password().errors(); track $index) {
          <span [fldErr]="error">{{ error.message }}</span>
        }
      </div>

      <button type="submit" [disabled]="loginForm().invalid()">Sign In</button>
    </form>
  `,
})
export class LoginComponent {
  model = signal({ email: '', password: '' });

  loginForm = form(this.model, (schema) => {
    required(schema.email, { message: 'Email is required' });
    email(schema.email, { message: 'Please enter a valid email' });
    required(schema.password, { message: 'Password is required' });
  });
}
```

---

## Directives

### `Frm` — Form Root

Wraps your form and binds to an Angular Signal Forms `FieldTree`.

```html
<form [frm]="myForm">
  <!-- form content -->
</form>
```

| Signal         | Type            | Description                                          |
| -------------- | --------------- | ---------------------------------------------------- |
| `frm`          | `FieldTree<T>`  | The Angular Signal Forms field tree (required input) |
| `state`        | `FieldState<T>` | Current form state                                   |
| `value`        | `T`             | Current form value                                   |
| `valid`        | `boolean`       | Form passes all validation                           |
| `invalid`      | `boolean`       | Form has validation errors                           |
| `touched`      | `boolean`       | Any field has been touched                           |
| `dirty`        | `boolean`       | Any field has been modified                          |
| `handleSubmit` | `SubmitEvent`   | Submit event (default prevented)                     |
| `handleReset`  | `Event`         | Reset event (default prevented)                      |

---

### `FldCtr` — Field Root

Container for a single form field. Orchestrates the relationship between label, input, hints, and errors.

```html
<div fldCtr>
  <label fldLbl>Field Label</label>
  <input [field]="form.fieldName" fld />
  <span fldHint>Helpful text</span>
  @for (error of form.fieldName().errors(); track $index) {
    <span [fldErr]="error">{{ error.message }}</span>
  }
</div>
```

**What it does:**

- Generates unique IDs for the field, hints, and errors
- Calculates `aria-describedby` values
- Tracks when errors should be shown (invalid + touched)

| Signal            | Type             | Description                            |
| ----------------- | ---------------- | -------------------------------------- |
| `rootId`          | `string`         | Generated unique ID (e.g., `fldCtr-1`)    |
| `fieldId`         | `string`         | ID for the input (`fldCtr-1-field`)       |
| `errorId`         | `string`         | ID for error container (`fldCtr-1-error`) |
| `hintId`          | `string`         | ID for hint container (`fldCtr-1-hint`)   |
| `showErrors`      | `boolean`        | Whether errors should display          |
| `ariaDescribedBy` | `string \| null` | Computed aria-describedby value        |

---

### `FldLbl` — Label

Label element that automatically links to its field via `for` attribute.

```html
<label fldLbl>Username</label>
```

**Accessibility:**

- Sets `for` attribute to match field's `id`
- Creates programmatic label association for screen readers

---

### `Fld` — Field Input

The main input directive. Applies to any element with Angular's `[field]` directive.

```html
<input [field]="form.email" fld />
<textarea [field]="form.bio" fld></textarea>
<select [field]="form.country" fld>
  ...
</select>
```

**Accessibility Attributes (automatic):**

| Attribute              | When Applied           |
| ---------------------- | ---------------------- |
| `id`                   | Always (generated)     |
| `name`                 | Always (from field)    |
| `aria-invalid="true"`  | Invalid AND touched    |
| `aria-required="true"` | Has required validator |
| `aria-describedby`     | Hints/errors present   |
| `aria-disabled="true"` | Field is disabled      |

**Data Attributes for Styling:**

| Attribute       | Condition                          |
| --------------- | ---------------------------------- |
| `data-touched`  | Field has been focused and blurred |
| `data-dirty`    | Field value has been modified      |
| `data-valid`    | Field passes validation            |
| `data-invalid`  | Field has validation errors        |
| `data-disabled` | Field is disabled                  |
| `data-readonly` | Field is readonly                  |

**Example CSS:**

```css
[fld][data-invalid][data-touched] {
  border-color: var(--error);
}

[fld][data-valid][data-touched] {
  border-color: var(--success);
}

[fld][data-disabled] {
  opacity: 0.5;
  cursor: not-allowed;
}
```

---

### `FldErr` — Error Messages

Displays a single validation error with screen reader announcements. Use with Angular's `@for` to iterate over errors.

```html
<!-- Display all errors with @for -->
@for (error of form.email().errors(); track $index) {
  <span [fldErr]="error">{{ error.message }}</span>
}
```

**Why `@for`?**

The `@for` loop provides several advantages:

- **Full control** — You decide exactly how errors render
- **Clean DOM** — No hidden elements when valid
- **Flexible** — Custom templates, conditional rendering, animations
- **Type-safe** — Full access to the `ValidationError` object

**Accessibility:**

- `role="alert"` — Announces to screen readers immediately
- `aria-atomic="true"` — Reads entire message, not just changes
- Proper ID for `aria-describedby` association
- Only renders when errors exist (no hidden elements)

| Signal    | Type                     | Description                                 |
| --------- | ------------------------ | ------------------------------------------- |
| `fldErr`  | `ValidationError`        | The validation error object (required)      |
| `kind`    | `string`                 | The error kind (e.g., 'required', 'email')  |
| `message` | `string \| undefined`    | The error message (if provided)             |
| `errorId` | `string`                 | Generated error container ID                |
| `state`   | `FieldState<T>`          | Current field state                         |

---

### `FldHint` — Hint Text

Descriptive help text linked to the field.

```html
<span fldHint>Password must be at least 8 characters</span>
<span fldHint>Include one number and one special character</span>
```

**Accessibility:**

- Always visible (unlike errors)
- Linked to input via `aria-describedby`

---

## Complete Example

```typescript
@Component({
  imports: [Frm, FldCtr, FldLbl, Fld, FldErr, FldHint, Field],
  template: `
    <form [frm]="userForm" class="space-y-6">
      <!-- Username field -->
      <div fldCtr class="field-group">
        <label fldLbl class="label">Username</label>
        <input [field]="userForm.username" fld class="input" autocomplete="username" />
        <span fldHint class="hint">Choose a unique username</span>
        @for (error of userForm.username().errors(); track $index) {
          <span [fldErr]="error" class="error">{{ error.message }}</span>
        }
      </div>

      <!-- Email field -->
      <div fldCtr class="field-group">
        <label fldLbl class="label">Email</label>
        <input type="email" [field]="userForm.email" fld class="input" autocomplete="email" />
        <span fldHint class="hint">We'll send a confirmation email</span>
        @for (error of userForm.email().errors(); track $index) {
          <span [fldErr]="error" class="error">{{ error.message }}</span>
        }
      </div>

      <!-- Password field -->
      <div fldCtr class="field-group">
        <label fldLbl class="label">Password</label>
        <input
          type="password"
          [field]="userForm.password"
          fld
          class="input"
          autocomplete="new-password"
        />
        <span fldHint class="hint">At least 8 characters</span>
        @for (error of userForm.password().errors(); track $index) {
          <span [fldErr]="error" class="error">{{ error.message }}</span>
        }
      </div>

      <button type="submit" [disabled]="userForm().invalid()" class="btn btn-primary">
        Create Account
      </button>
    </form>
  `,
  styles: `
    .input[data-invalid][data-touched] {
      border-color: #ef4444;
    }
    .input[data-valid][data-touched] {
      border-color: #22c55e;
    }
    .error {
      color: #ef4444;
      font-size: 0.875rem;
    }
    .hint {
      color: #6b7280;
      font-size: 0.875rem;
    }
  `,
})
export class SignupComponent {
  model = signal({
    username: '',
    email: '',
    password: '',
  });

  userForm = form(this.model, (schema) => {
    required(schema.username, { message: 'Username is required' });
    minLength(schema.username, 3, { message: 'At least 3 characters' });

    required(schema.email, { message: 'Email is required' });
    email(schema.email, { message: 'Enter a valid email' });

    required(schema.password, { message: 'Password is required' });
    minLength(schema.password, 8, { message: 'At least 8 characters' });
  });
}
```

---

## Why Signal Forms?

Angular Signal Forms (v21+) represent a paradigm shift in form handling:

| Feature          | Reactive Forms   | Signal Forms |
| ---------------- | ---------------- | ------------ |
| State Management | RxJS Observables | Signals      |
| Type Safety      | Partial          | Full         |
| Performance      | Good             | Excellent    |
| Boilerplate      | Moderate         | Minimal      |
| Learning Curve   | Steep            | Gentle       |

`@terse-ui/forms` is designed specifically for Signal Forms, providing the accessibility layer that the core API doesn't include.

---

## A11y Compliance

Every form built with `@terse-ui/forms` automatically follows:

- **WCAG 2.1 AA** — Required accessibility standards
- **WAI-ARIA 1.2** — Proper ARIA attributes
- **Error Identification** — Clear error communication
- **Labels & Instructions** — Proper form labeling
- **Input Assistance** — Helpful error messages

### Key A11y Features

| Feature             | Implementation                             |
| ------------------- | ------------------------------------------ |
| Label Association   | `for`/`id` linking                         |
| Error Announcements | `role="alert"`, `aria-atomic="true"`       |
| Invalid State       | `aria-invalid="true"` (only when touched)  |
| Required Fields     | `aria-required="true"`                     |
| Descriptions        | `aria-describedby`                         |
| Clean DOM           | Errors only render when they exist         |

---

## Testing

```bash
pnpm test:forms
```

**68 tests** covering:

- ID generation
- Label-input association
- aria-\* attribute management
- Error visibility timing
- Filtered error display
- Data attributes for styling

```typescript
// Predictable test selectors in dev mode
screen.getByTestId('Fld:fldCtr-1-field');
screen.getByTestId('FldErr:fldCtr-1-error');
```

---

## Related

- [@terse-ui/core](../core) — Core primitives and Base class
- [Angular Signal Forms](https://angular.dev/guide/forms/signals) — Official docs
- [WAI-ARIA Forms](https://www.w3.org/WAI/tutorials/forms/) — W3C guidelines

---

## License

MIT
