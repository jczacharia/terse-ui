import { Component, signal } from '@angular/core';
import { email as emailValidator, Field, form, required } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { render, RenderResult } from '@testing-library/angular';
import { Fdr } from './fdr';
import { Fld } from './fld';
import { FldErr } from './fld-err';
import { Frm } from './frm';
import { Lbl } from './lbl';

describe('FldErr', () => {
  type Model = { email: string };

  @Component({
    selector: 'fld-err-test-harness',
    imports: [Frm, Fdr, Lbl, Fld, FldErr, Field],
    template: `
      <form [frm]="form">
        <div fdr>
          <label lbl>Email</label>
          <input type="email" [field]="form.email" fld />
          <span fldErr></span>
          <span fldErr="required">Email is required</span>
          <span fldErr="email">Please enter a valid email</span>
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

  // Get FldErr by index (0=all errors, 1=required, 2=email)
  const getFldErrByIndex = (index: number) => {
    const elements = getAllFldErrDebug();
    return elements[index]?.injector.get<FldErr<string>>(FldErr);
  };

  const getErrElementByIndex = (index: number) => {
    const elements = getAllFldErrDebug();
    return elements[index]?.nativeElement as HTMLElement;
  };

  const getFldDebug = () => harness.debugElement.query(By.directive(Fld));
  const getInput = () => getFldDebug().nativeElement as HTMLInputElement;

  beforeEach(async () => {
    harness = await render(FldErrTestHarness);
  });

  describe('a11y attributes', () => {
    it('should have role="alert"', () => {
      const errEl = getErrElementByIndex(0);
      expect(errEl.getAttribute('role')).toBe('alert');
    });

    it('should have aria-atomic="true"', () => {
      const errEl = getErrElementByIndex(0);
      expect(errEl.getAttribute('aria-atomic')).toBe('true');
    });

    it('should have matching error ID', () => {
      const fldErr = getFldErrByIndex(0);
      const errEl = getErrElementByIndex(0);

      expect(errEl.id).toBe(fldErr.errorId());
    });
  });

  describe('visibility before touch', () => {
    it('should be hidden before touch', () => {
      const errEl = getErrElementByIndex(0);
      expect(errEl.style.display).toBe('none');
    });

    it('should have aria-hidden="true" before touch', () => {
      const errEl = getErrElementByIndex(0);
      expect(errEl.getAttribute('aria-hidden')).toBe('true');
    });

    it('should not have data-visible before touch', () => {
      const errEl = getErrElementByIndex(0);
      expect(errEl.getAttribute('data-visible')).toBeNull();
    });
  });

  describe('visibility after touch when invalid', () => {
    beforeEach(async () => {
      const input = getInput();
      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();
    });

    it('should be visible after touch when invalid', () => {
      const errEl = getErrElementByIndex(0);
      expect(errEl.style.display).not.toBe('none');
    });

    it('should not have aria-hidden after touch when invalid', () => {
      const errEl = getErrElementByIndex(0);
      expect(errEl.getAttribute('aria-hidden')).toBeNull();
    });

    it('should have data-visible="true" after touch when invalid', () => {
      const errEl = getErrElementByIndex(0);
      expect(errEl.getAttribute('data-visible')).toBe('true');
    });
  });

  describe('visibility when valid', () => {
    beforeEach(async () => {
      const input = getInput();
      input.focus();
      input.value = 'valid@email.com';
      input.dispatchEvent(new Event('input'));
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();
    });

    it('should be hidden when valid', () => {
      const errEl = getErrElementByIndex(0);
      expect(errEl.style.display).toBe('none');
    });
  });

  describe('error filtering by kind', () => {
    describe('empty field (required error only)', () => {
      beforeEach(async () => {
        const input = getInput();
        input.focus();
        input.blur();
        await harness.fixture.whenStable();
        harness.fixture.detectChanges();
      });

      it('should show required error', () => {
        // Index 1 is the required error
        const errEl = getErrElementByIndex(1);
        expect(errEl.style.display).not.toBe('none');
      });

      it('should hide email format error', () => {
        // Index 2 is the email error
        const errEl = getErrElementByIndex(2);
        expect(errEl.style.display).toBe('none');
      });
    });

    describe('invalid email (email error only)', () => {
      beforeEach(async () => {
        const input = getInput();
        input.focus();
        input.value = 'not-an-email';
        input.dispatchEvent(new Event('input'));
        input.blur();
        await harness.fixture.whenStable();
        harness.fixture.detectChanges();
      });

      it('should hide required error (field is not empty)', () => {
        // Index 1 is the required error
        const errEl = getErrElementByIndex(1);
        expect(errEl.style.display).toBe('none');
      });

      it('should show email format error', () => {
        // Index 2 is the email error
        const errEl = getErrElementByIndex(2);
        expect(errEl.style.display).not.toBe('none');
      });
    });
  });

  describe('error messages', () => {
    beforeEach(async () => {
      const input = getInput();
      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();
    });

    it('should provide messages array', () => {
      const fldErr = getFldErrByIndex(0);
      expect(fldErr.messages().length).toBeGreaterThan(0);
    });

    it('should provide firstMessage accessor', () => {
      const fldErr = getFldErrByIndex(0);
      expect(fldErr.firstMessage()).toBeDefined();
    });

    it('should provide filteredErrors for specific kind', () => {
      // Index 1 is the required error
      const requiredErr = getFldErrByIndex(1);
      expect(requiredErr.filteredErrors().length).toBe(1);
      expect(requiredErr.filteredErrors()[0].kind).toBe('required');
    });
  });
});
