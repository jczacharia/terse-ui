import { Component, signal } from '@angular/core';
import { Field, form, required } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { render, RenderResult } from '@testing-library/angular';
import { Fdr } from './fdr';
import { Fld } from './fld';
import { FldErr } from './fld-err';
import { FldHint } from './fld-hint';
import { Frm } from './frm';
import { Lbl } from './lbl';

describe('Fdr', () => {
  type Model = { username: string };

  @Component({
    selector: 'fdr-test-harness',
    imports: [Frm, Fdr, Lbl, Fld, FldErr, FldHint, Field],
    template: `
      <form [frm]="form">
        <div fdr data-testid="username-fdr">
          <label lbl>Username</label>
          <input [field]="form.username" fld />
          <span fldHint>Choose a unique username</span>
          <span fldErr></span>
        </div>
      </form>
    `,
  })
  class FdrTestHarness {
    readonly model = signal<Model>({ username: '' });
    readonly form = form(this.model, (schema) => {
      required(schema.username, { message: 'Username is required' });
    });
  }

  let harness: RenderResult<FdrTestHarness>;

  const getFdr = () => {
    const el = harness.debugElement.query(By.css('[data-testid="username-fdr"]'));
    return el.injector.get<Fdr<string>>(Fdr);
  };

  beforeEach(async () => {
    harness = await render(FdrTestHarness);
  });

  describe('ID generation', () => {
    it('should generate a unique root ID', () => {
      const fdr = getFdr();
      expect(fdr.rootId()).toMatch(/^fdr-\d+$/);
    });

    it('should generate field ID from root ID', () => {
      const fdr = getFdr();
      expect(fdr.fieldId()).toBe(`${fdr.rootId()}-field`);
    });

    it('should generate error ID from root ID', () => {
      const fdr = getFdr();
      expect(fdr.errorId()).toBe(`${fdr.rootId()}-error`);
    });

    it('should generate hint ID from root ID', () => {
      const fdr = getFdr();
      expect(fdr.hintId()).toBe(`${fdr.rootId()}-hint`);
    });
  });

  describe('content children queries', () => {
    it('should find the label directive', () => {
      const fdr = getFdr();
      expect(fdr.lbl()).toBeDefined();
    });

    it('should find error directives', () => {
      const fdr = getFdr();
      expect(fdr.errors().length).toBe(1);
    });

    it('should find hint directives', () => {
      const fdr = getFdr();
      expect(fdr.hints().length).toBe(1);
    });
  });

  describe('field state', () => {
    it('should expose field state from child Fld', () => {
      const fdr = getFdr();
      expect(fdr.value()).toBe('');
      expect(fdr.invalid()).toBe(true);
      expect(fdr.valid()).toBe(false);
    });

    it('should track touched state', async () => {
      const fdr = getFdr();
      const input = harness.debugElement.query(By.directive(Fld)).nativeElement as HTMLInputElement;

      expect(fdr.touched()).toBe(false);

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(fdr.touched()).toBe(true);
    });

    it('should track dirty state', async () => {
      const fdr = getFdr();
      const input = harness.debugElement.query(By.directive(Fld)).nativeElement as HTMLInputElement;

      expect(fdr.dirty()).toBe(false);

      input.focus();
      input.value = 'changed';
      input.dispatchEvent(new Event('input'));
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(fdr.dirty()).toBe(true);
    });
  });

  describe('showErrors', () => {
    it('should not show errors before touch', () => {
      const fdr = getFdr();
      expect(fdr.showErrors()).toBe(false);
    });

    it('should show errors after touch when invalid', async () => {
      const fdr = getFdr();
      const input = harness.debugElement.query(By.directive(Fld)).nativeElement as HTMLInputElement;

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(fdr.showErrors()).toBe(true);
    });

    it('should not show errors after touch when valid', async () => {
      const fdr = getFdr();
      const input = harness.debugElement.query(By.directive(Fld)).nativeElement as HTMLInputElement;

      input.focus();
      input.value = 'validuser';
      input.dispatchEvent(new Event('input'));
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(fdr.showErrors()).toBe(false);
    });
  });

  describe('ariaDescribedBy', () => {
    it('should include hint ID when hints are present', () => {
      const fdr = getFdr();
      const ariaDescribedBy = fdr.ariaDescribedBy();
      expect(ariaDescribedBy).toContain(fdr.hintId());
    });

    it('should not include error ID before touch', () => {
      const fdr = getFdr();
      const ariaDescribedBy = fdr.ariaDescribedBy();
      expect(ariaDescribedBy).not.toContain(fdr.errorId());
    });

    it('should include error ID when errors are visible', async () => {
      const fdr = getFdr();
      const input = harness.debugElement.query(By.directive(Fld)).nativeElement as HTMLInputElement;

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      const ariaDescribedBy = fdr.ariaDescribedBy();
      expect(ariaDescribedBy).toContain(fdr.errorId());
    });
  });
});
