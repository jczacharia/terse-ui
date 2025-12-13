import { Component, signal } from '@angular/core';
import { email as emailValidator, Field, form, required } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { render, RenderResult } from '@testing-library/angular';
import { FldCtr } from './fld-ctr';
import { Fld } from './fld';
import { FldErr } from './fld-err';
import { Frm } from './frm';
import { FldLbl } from './fld-lbl';

describe('FldErr', () => {
  type Model = { email: string };

  @Component({
    selector: 'fld-err-test-harness',
    imports: [Frm, FldCtr, FldLbl, Fld, FldErr, Field],
    template: `
      <form [frm]="form">
        <div fldCtr>
          <label fldLbl>Email</label>
          <input type="email" [field]="form.email" fld />
          @for (error of form.email().errors(); track $index) {
            <span [fldErr]="error">{{ error.message }}</span>
          }
        </div>
      </form>
    `,
  })
  class FldErrTestHarness {
    readonly model = signal<Model>({ email: '' });
    readonly form = form(this.model, (schema) => {
      required(schema.email, { message: 'Email is required' });
      emailValidator(schema.email, { message: 'Please enter a valid email' });
    });
  }

  let harness: RenderResult<FldErrTestHarness>;

  // Get all FldErr directives
  const getAllFldErrDebug = () => harness.debugElement.queryAll(By.directive(FldErr));
  const getAllErrElements = () => getAllFldErrDebug().map((d) => d.nativeElement as HTMLElement);

  // Get FldErr by index
  const getFldErrByIndex = (index: number) => {
    const elements = getAllFldErrDebug();
    return elements[index]?.injector.get<FldErr<string>>(FldErr);
  };

  const getErrElementByIndex = (index: number) => getAllErrElements()[index];

  const getFldDebug = () => harness.debugElement.query(By.directive(Fld));
  const getInput = () => getFldDebug().nativeElement as HTMLInputElement;

  beforeEach(async () => {
    harness = await render(FldErrTestHarness);
  });

  describe('rendering behavior', () => {
    it('should render error elements when field has errors', () => {
      // Field starts with empty value, so required error exists
      const errElements = getAllErrElements();
      expect(errElements.length).toBeGreaterThan(0);
    });

    it('should not render any errors when field is valid', async () => {
      const input = getInput();

      input.focus();
      input.value = 'valid@email.com';
      input.dispatchEvent(new Event('input'));
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      const errElements = getAllErrElements();
      expect(errElements.length).toBe(0);
    });
  });

  describe('a11y attributes', () => {
    it('should have role="alert" on error elements', () => {
      const errEl = getErrElementByIndex(0);
      expect(errEl.getAttribute('role')).toBe('alert');
    });

    it('should have aria-atomic="true" on error elements', () => {
      const errEl = getErrElementByIndex(0);
      expect(errEl.getAttribute('aria-atomic')).toBe('true');
    });

    it('should have matching error ID from parent FldCtr', () => {
      const fldErr = getFldErrByIndex(0);
      const errEl = getErrElementByIndex(0);

      expect(errEl.id).toBe(fldErr.errorId());
    });
  });

  describe('error data', () => {
    it('should expose the error kind', () => {
      const fldErr = getFldErrByIndex(0);
      expect(fldErr.kind()).toBe('required');
    });

    it('should expose the error message', () => {
      const fldErr = getFldErrByIndex(0);
      expect(fldErr.message()).toBe('Email is required');
    });

    it('should display the error message in content', () => {
      const errEl = getErrElementByIndex(0);
      expect(errEl.textContent?.trim()).toBe('Email is required');
    });
  });

  describe('error types', () => {
    describe('empty field (required error)', () => {
      it('should show required error for empty field', () => {
        const errElements = getAllErrElements();
        expect(errElements.length).toBe(1);

        const fldErr = getFldErrByIndex(0);
        expect(fldErr.kind()).toBe('required');
      });
    });

    describe('invalid email (email error)', () => {
      beforeEach(async () => {
        const input = getInput();
        input.focus();
        input.value = 'not-an-email';
        input.dispatchEvent(new Event('input'));
        await harness.fixture.whenStable();
        harness.fixture.detectChanges();
      });

      it('should show email error for invalid email', () => {
        const errElements = getAllErrElements();
        expect(errElements.length).toBe(1);

        const fldErr = getFldErrByIndex(0);
        expect(fldErr.kind()).toBe('email');
      });

      it('should display email error message', () => {
        const errEl = getErrElementByIndex(0);
        expect(errEl.textContent?.trim()).toBe('Please enter a valid email');
      });
    });

    describe('valid email (no errors)', () => {
      beforeEach(async () => {
        const input = getInput();
        input.focus();
        input.value = 'valid@email.com';
        input.dispatchEvent(new Event('input'));
        await harness.fixture.whenStable();
        harness.fixture.detectChanges();
      });

      it('should not render any error elements when valid', () => {
        const errElements = getAllErrElements();
        expect(errElements.length).toBe(0);
      });
    });
  });

  describe('field state access', () => {
    it('should expose field state from parent FldCtr', () => {
      const fldErr = getFldErrByIndex(0);
      expect(fldErr.state()).toBeDefined();
      expect(fldErr.state().value()).toBe('');
    });
  });
});
