import { Component, signal } from '@angular/core';
import { email as emailValidator, Field, form, required } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { render, RenderResult } from '@testing-library/angular';
import { Fdr } from './fdr';
import { Fld } from './fld';
import { FldErr } from './fld-err';
import { FldHint } from './fld-hint';
import { Frm } from './frm';
import { Lbl } from './lbl';

describe('Fld', () => {
  type Model = { email: string };

  @Component({
    selector: 'fld-test-harness',
    imports: [Frm, Fdr, Lbl, Fld, FldErr, FldHint, Field],
    template: `
      <form [frm]="form">
        <div fdr>
          <label lbl>Email</label>
          <input type="email" [field]="form.email" fld data-testid="email-input" />
          <span fldHint>We will never share your email</span>
          <span fldErr></span>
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

  const getFld = () => {
    const el = harness.debugElement.query(By.css('[data-testid="email-input"]'));
    return el.injector.get<Fld<string>>(Fld);
  };

  const getInputElement = () =>
    harness.debugElement.query(By.css('[data-testid="email-input"]'))
      .nativeElement as HTMLInputElement;

  beforeEach(async () => {
    harness = await render(FldTestHarness);
  });

  describe('ID attributes', () => {
    it('should have a unique ID', () => {
      const input = getInputElement();
      expect(input.id).toMatch(/^fdr-\d+-field$/);
    });

    it('should have a name attribute', () => {
      const fld = getFld();
      const input = getInputElement();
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
      const input = getInputElement();

      expect(fld.touched()).toBe(false);

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(fld.touched()).toBe(true);
    });

    it('should expose dirty signal', async () => {
      const fld = getFld();
      const input = getInputElement();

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
      const input = getInputElement();
      expect(input.getAttribute('aria-invalid')).toBeNull();
    });

    it('should set aria-invalid="true" after touch when invalid', async () => {
      const input = getInputElement();

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(input.getAttribute('aria-invalid')).toBe('true');
    });

    it('should not set aria-invalid when valid', async () => {
      const input = getInputElement();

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
      const input = getInputElement();
      const ariaDescribedBy = input.getAttribute('aria-describedby');

      expect(ariaDescribedBy).toContain(fld.fldRt.hintId());
    });

    it('should include error ID when errors visible', async () => {
      const fld = getFld();
      const input = getInputElement();

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      const ariaDescribedBy = input.getAttribute('aria-describedby');
      expect(ariaDescribedBy).toContain(fld.fldRt.errorId());
    });
  });

  describe('aria-required', () => {
    it('should set aria-required when field has required error', () => {
      const input = getInputElement();
      expect(input.getAttribute('aria-required')).toBe('true');
    });

    it('should not set aria-required when field is valid (no required error)', async () => {
      const input = getInputElement();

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
      const input = getInputElement();

      expect(input.getAttribute('data-touched')).toBeNull();

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(input.getAttribute('data-touched')).toBe('true');
    });

    it('should add data-dirty after value change', async () => {
      const input = getInputElement();

      expect(input.getAttribute('data-dirty')).toBeNull();

      input.focus();
      input.value = 'test';
      input.dispatchEvent(new Event('input'));
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(input.getAttribute('data-dirty')).toBe('true');
    });

    it('should add data-invalid when invalid', () => {
      const input = getInputElement();
      expect(input.getAttribute('data-invalid')).toBe('true');
    });

    it('should add data-valid when valid', async () => {
      const input = getInputElement();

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
