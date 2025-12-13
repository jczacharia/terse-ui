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
        <div fdr>
          <label lbl>Username</label>
          <input [field]="form.username" fld />
          <span fldHint>Choose a unique username</span>
          @for (error of form.username().errors(); track $index) {
            <span [fldErr]="error">{{ error.message }}</span>
          }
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
    const el = harness.debugElement.query(By.directive(Fdr));
    return el.injector.get<Fdr<string>>(Fdr);
  };

  const getFld = () => harness.debugElement.query(By.directive(Fld));
  const getInput = () => getFld().nativeElement as HTMLInputElement;
  const getFldErr = (i:number) => harness.debugElement.queryAll(By.directive(FldErr))[i];
  const getFldHint = (i:number) => harness.debugElement.queryAll(By.directive(FldHint))[i];

  beforeEach(async () => {
    harness = await render(FdrTestHarness);
  });

  describe('ID generation', () => {
    it('should generate a unique root ID', () => {
      const fdr = getFdr();
      expect(fdr.fdrId()).toMatch(getFld().injector.get<Fld<string>>(Fld).fieldId());
    });

    it('should generate field ID from root ID', () => {
      const fdr = getFdr();
      expect(fdr.fieldId()).toBe(getFld().injector.get<Fld<string>>(Fld).fieldId());
    });

    it('should generate error ID from root ID', () => {
      const fdr = getFdr();
      expect(getFldErr(0).nativeElement.id).toBe(fdr.fldErrs()[0].errorId());
    });

    it('should generate hint ID from root ID', () => {
      const fdr = getFdr();
      expect(getFldHint(0).nativeElement.id).toBe(fdr.fldHints()[0].hintId());
    });
  });

  describe('content children queries', () => {
    it('should find the label directive', () => {
      const fdr = getFdr();
      expect(fdr.lbl()).toBeDefined();
    });

    it('should find error directives', () => {
      const fdr = getFdr();
      expect(fdr.fldErrs().length).toBe(1);
    });

    it('should find hint directives', () => {
      const fdr = getFdr();
      expect(fdr.fldHints().length).toBe(1);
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
      const input = getInput();

      expect(fdr.touched()).toBe(false);

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(fdr.touched()).toBe(true);
    });

    it('should track dirty state', async () => {
      const fdr = getFdr();
      const input = getInput();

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
      expect(fdr.anyShownErrors()).toBe(false);
    });

    it('should show errors after touch when invalid', async () => {
      const fdr = getFdr();
      const input = getInput();

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(fdr.anyShownErrors()).toBe(true);
    });

    it('should not show errors after touch when valid', async () => {
      const fdr = getFdr();
      const input = getInput();

      input.focus();
      input.value = 'validuser';
      input.dispatchEvent(new Event('input'));
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(fdr.anyShownErrors()).toBe(false);
    });
  });

  describe('ariaDescribedBy', () => {
    it('should include hint ID when hints are present', () => {
      const fdr = getFdr();
      const ariaDescribedBy = fdr.ariaDescribedBy();
      expect(ariaDescribedBy).toContain(getFldHint(0).nativeElement.id);
    });

    it('should not include error ID before touch', () => {
      const fdr = getFdr();
      const ariaDescribedBy = fdr.ariaDescribedBy();
      expect(ariaDescribedBy).not.toContain(getFldErr(0).nativeElement.id);
    });

    it('should include error ID when errors are visible', async () => {
      const fdr = getFdr();
      const input = getInput();

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      const ariaDescribedBy = fdr.ariaDescribedBy();
      expect(ariaDescribedBy).toContain(getFldErr(0).nativeElement.id);
    });
  });
});
