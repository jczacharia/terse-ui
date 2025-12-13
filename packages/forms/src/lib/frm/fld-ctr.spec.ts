import { Component, signal } from '@angular/core';
import { Field, form, required } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { render, RenderResult } from '@testing-library/angular';
import { FldCtr } from './fld-ctr';
import { Fld } from './fld';
import { FldErr } from './fld-err';
import { FldHint } from './fld-hint';
import { Frm } from './frm';
import { FldLbl } from './fld-lbl';

describe('FldCtr', () => {
  type Model = { username: string };

  @Component({
    selector: 'fldCtr-test-harness',
    imports: [Frm, FldCtr, FldLbl, Fld, FldErr, FldHint, Field],
    template: `
      <form [frm]="form">
        <div fldCtr>
          <label fldLbl>Username</label>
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
    const el = harness.debugElement.query(By.directive(FldCtr));
    return el.injector.get<FldCtr<string>>(FldCtr);
  };

  const getFld = () => harness.debugElement.query(By.directive(Fld));
  const getInput = () => getFld().nativeElement as HTMLInputElement;
  const getFldErr = (i:number) => harness.debugElement.queryAll(By.directive(FldErr))[i];
  const getFldHint = (i:number) => harness.debugElement.queryAll(By.directive(FldHint))[i];

  beforeEach(async () => {
    harness = await render(FdrTestHarness);
  });

  describe('ID generation', () => {
    it('should generate a unique controller ID', () => {
      const fldCtr = getFdr();
      expect(fldCtr.fdrId()).toMatch(getFld().injector.get<Fld<string>>(Fld).fieldId());
    });

    it('should generate field ID from controller ID', () => {
      const fldCtr = getFdr();
      expect(fldCtr.fieldId()).toBe(getFld().injector.get<Fld<string>>(Fld).fieldId());
    });

    it('should generate error ID from controller ID', () => {
      const fldCtr = getFdr();
      expect(getFldErr(0).nativeElement.id).toBe(fldCtr.fldErrs()[0].errorId());
    });

    it('should generate hint ID from controller ID', () => {
      const fldCtr = getFdr();
      expect(getFldHint(0).nativeElement.id).toBe(fldCtr.fldHints()[0].hintId());
    });
  });

  describe('content children queries', () => {
    it('should find the label directive', () => {
      const fldCtr = getFdr();
      expect(fldCtr.fldLbl()).toBeDefined();
    });

    it('should find error directives', () => {
      const fldCtr = getFdr();
      expect(fldCtr.fldErrs().length).toBe(1);
    });

    it('should find hint directives', () => {
      const fldCtr = getFdr();
      expect(fldCtr.fldHints().length).toBe(1);
    });
  });

  describe('field state', () => {
    it('should expose field state from child Fld', () => {
      const fldCtr = getFdr();
      expect(fldCtr.value()).toBe('');
      expect(fldCtr.invalid()).toBe(true);
      expect(fldCtr.valid()).toBe(false);
    });

    it('should track touched state', async () => {
      const fldCtr = getFdr();
      const input = getInput();

      expect(fldCtr.touched()).toBe(false);

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(fldCtr.touched()).toBe(true);
    });

    it('should track dirty state', async () => {
      const fldCtr = getFdr();
      const input = getInput();

      expect(fldCtr.dirty()).toBe(false);

      input.focus();
      input.value = 'changed';
      input.dispatchEvent(new Event('input'));
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(fldCtr.dirty()).toBe(true);
    });
  });

  describe('showErrors', () => {
    it('should not show errors before touch', () => {
      const fldCtr = getFdr();
      expect(fldCtr.anyShownErrors()).toBe(false);
    });

    it('should show errors after touch when invalid', async () => {
      const fldCtr = getFdr();
      const input = getInput();

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(fldCtr.anyShownErrors()).toBe(true);
    });

    it('should not show errors after touch when valid', async () => {
      const fldCtr = getFdr();
      const input = getInput();

      input.focus();
      input.value = 'validuser';
      input.dispatchEvent(new Event('input'));
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(fldCtr.anyShownErrors()).toBe(false);
    });
  });

  describe('ariaDescribedBy', () => {
    it('should include hint ID when hints are present', () => {
      const fldCtr = getFdr();
      const ariaDescribedBy = fldCtr.ariaDescribedBy();
      expect(ariaDescribedBy).toContain(getFldHint(0).nativeElement.id);
    });

    it('should not include error ID before touch', () => {
      const fldCtr = getFdr();
      const ariaDescribedBy = fldCtr.ariaDescribedBy();
      expect(ariaDescribedBy).not.toContain(getFldErr(0).nativeElement.id);
    });

    it('should include error ID when errors are visible', async () => {
      const fldCtr = getFdr();
      const input = getInput();

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      const ariaDescribedBy = fldCtr.ariaDescribedBy();
      expect(ariaDescribedBy).toContain(getFldErr(0).nativeElement.id);
    });
  });
});
