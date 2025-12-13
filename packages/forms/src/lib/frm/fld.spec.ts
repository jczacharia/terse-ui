import { Component, signal } from '@angular/core';
import { email as emailValidator, Field, form, required } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { render, RenderResult } from '@testing-library/angular';
import { FldCtr } from './fld-ctr';
import { Fld } from './fld';
import { FldErr } from './fld-err';
import { FldHint } from './fld-hint';
import { Frm } from './frm';
import { FldLbl } from './fld-lbl';

describe('Fld', () => {
  type Model = { email: string };

  @Component({
    selector: 'fld-test-harness',
    imports: [Frm, FldCtr, FldLbl, Fld, FldErr, FldHint, Field],
    template: `
      <form [frm]="form">
        <div fldCtr>
          <label fldLbl>Email</label>
          <input type="email" [field]="form.email" fld />
          <span fldHint>We will never share your email</span>
          @for (error of form.email().errors(); track $index) {
            <span [fldErr]="error">{{ error.message }}</span>
          }
        </div>
      </form>
    `,
  })
  class FldTestHarness {
    readonly model = signal<Model>({ email: '' });
    readonly form = form(this.model, (schema) => {
      required(schema.email, { message: 'Email is required' });
      emailValidator(schema.email, { message: 'Please enter a valid email' });
    });
  }

  let harness: RenderResult<FldTestHarness>;

  const getFldDebug = () => harness.debugElement.query(By.directive(Fld));
  const getFld = () => getFldDebug().injector.get<Fld<string>>(Fld);
  const getInput = () => getFldDebug().nativeElement as HTMLInputElement;
  const getFldErr = (i:number) => harness.debugElement.queryAll(By.directive(FldErr))[i];
  const getFldHint = (i:number) => harness.debugElement.queryAll(By.directive(FldHint))[i];

  beforeEach(async () => {
    harness = await render(FldTestHarness);
  });

  describe('ID attributes', () => {
    it('should have a unique ID', () => {
      const input = getInput();
      expect(input.id).toMatch(getFld().fieldId());
    });

    it('should have a name attribute', () => {
      const fld = getFld();
      const input = getInput();
      expect(input.getAttribute('name')).toBe(fld.fieldName());
    });
  });

  describe('state signals', () => {
    it('should expose value signal', () => {
      const fld = getFld();
      expect(fld.value()).toBe('');
    });

    it('should expose touched signal', async () => {
      const fld = getFld();
      const input = getInput();

      expect(fld.touched()).toBe(false);

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(fld.touched()).toBe(true);
    });

    it('should expose dirty signal', async () => {
      const fld = getFld();
      const input = getInput();

      expect(fld.dirty()).toBe(false);

      input.focus();
      input.value = 'test@test.com';
      input.dispatchEvent(new Event('input'));
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(fld.dirty()).toBe(true);
    });

    it('should expose valid/invalid signals', () => {
      const fld = getFld();
      expect(fld.valid()).toBe(false);
      expect(fld.invalid()).toBe(true);
    });

    it('should expose errors signal', () => {
      const fld = getFld();
      expect(fld.errors().length).toBeGreaterThan(0);
      expect(fld.errors().some((e) => e.kind === 'required')).toBe(true);
    });
  });

  describe('aria-invalid', () => {
    it('should not set aria-invalid before touch', () => {
      const input = getInput();
      expect(input.getAttribute('aria-invalid')).toBeNull();
    });

    it('should set aria-invalid="true" after touch when invalid', async () => {
      const input = getInput();

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(input.getAttribute('aria-invalid')).toBe('true');
    });

    it('should not set aria-invalid when valid', async () => {
      const input = getInput();

      input.focus();
      input.value = 'valid@email.com';
      input.dispatchEvent(new Event('input'));
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(input.getAttribute('aria-invalid')).toBeNull();
    });
  });

  describe('aria-describedby', () => {
    it('should include hint ID', () => {
      const fld = getFld();
      const input = getInput();
      const ariaDescribedBy = input.getAttribute('aria-describedby');

      expect(ariaDescribedBy).toContain(getFldHint(0).nativeElement.id);
    });

    it('should include error ID when errors visible', async () => {
      const fld = getFld();
      const input = getInput();

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      const ariaDescribedBy = input.getAttribute('aria-describedby');
      expect(ariaDescribedBy).toContain(getFldErr(0).nativeElement.id);
    });
  });

  describe('aria-required', () => {
    it('should set aria-required when field has required error', () => {
      const input = getInput();
      expect(input.getAttribute('aria-required')).toBe('true');
    });

    it('should not set aria-required when field is valid (no required error)', async () => {
      const input = getInput();

      input.focus();
      input.value = 'valid@email.com';
      input.dispatchEvent(new Event('input'));
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      // When valid, there's no required error, so aria-required should be null
      expect(input.getAttribute('aria-required')).toBeNull();
    });
  });

  describe('data attributes for styling', () => {
    it('should add data-touched after focus/blur', async () => {
      const input = getInput();

      expect(input.getAttribute('data-touched')).toBeNull();

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(input.getAttribute('data-touched')).toBe('true');
    });

    it('should add data-dirty after value change', async () => {
      const input = getInput();

      expect(input.getAttribute('data-dirty')).toBeNull();

      input.focus();
      input.value = 'test';
      input.dispatchEvent(new Event('input'));
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(input.getAttribute('data-dirty')).toBe('true');
    });

    it('should add data-invalid when invalid', () => {
      const input = getInput();
      expect(input.getAttribute('data-invalid')).toBe('true');
    });

    it('should add data-valid when valid', async () => {
      const input = getInput();

      input.focus();
      input.value = 'valid@email.com';
      input.dispatchEvent(new Event('input'));
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(input.getAttribute('data-valid')).toBe('true');
      expect(input.getAttribute('data-invalid')).toBeNull();
    });
  });
});
