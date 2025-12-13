import { Component, signal } from '@angular/core';
import { Field, form } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { render, RenderResult } from '@testing-library/angular';
import { Fdr } from './fdr';
import { Fld } from './fld';
import { FldHint } from './fld-hint';
import { Frm } from './frm';
import { Lbl } from './lbl';

describe('FldHint', () => {
  type Model = { email: string };

  @Component({
    selector: 'fld-hint-test-harness',
    imports: [Frm, Fdr, Lbl, Fld, FldHint, Field],
    template: `
      <form [frm]="form">
        <div fdr>
          <label lbl>Email</label>
          <input type="email" [field]="form.email" fld />
          <span fldHint>We will never share your email</span>
        </div>
      </form>
    `,
  })
  class FldHintTestHarness {
    readonly model = signal<Model>({ email: 'test@example.com' });
    readonly form = form(this.model);
  }

  @Component({
    selector: 'multiple-hints-harness',
    imports: [Frm, Fdr, Lbl, Fld, FldHint, Field],
    template: `
      <form [frm]="form">
        <div fdr>
          <label lbl>Password</label>
          <input type="password" [field]="form.password" fld />
          <span fldHint>At least 8 characters</span>
          <span fldHint>Include a number</span>
          <span fldHint>Include a special character</span>
        </div>
      </form>
    `,
  })
  class MultipleHintsHarness {
    readonly model = signal({ password: '' });
    readonly form = form(this.model);
  }

  describe('single hint', () => {
    let harness: RenderResult<FldHintTestHarness>;

    const getHintDebug = () => harness.debugElement.query(By.directive(FldHint));
    const getHintElement = () => getHintDebug().nativeElement as HTMLElement;
    const getFldHint = () => getHintDebug().injector.get<FldHint<string>>(FldHint);

    const getFldDebug = () => harness.debugElement.query(By.directive(Fld));
    const getInputElement = () => getFldDebug().nativeElement as HTMLInputElement;

    beforeEach(async () => {
      harness = await render(FldHintTestHarness);
    });

    it('should have a unique ID', () => {
      const hintEl = getHintElement();
      expect(hintEl.id).toMatch(/^fdr-\d+-hint$/);
    });

    it('should have matching hint ID from Fdr', () => {
      const fldHint = getFldHint();
      const hintEl = getHintElement();

      expect(hintEl.id).toBe(fldHint.hintId());
    });

    it('should be linked via aria-describedby on the input', () => {
      const inputEl = getInputElement();
      const hintEl = getHintElement();

      const ariaDescribedBy = inputEl.getAttribute('aria-describedby');
      expect(ariaDescribedBy).toContain(hintEl.id);
    });

    it('should always be visible (unlike errors)', () => {
      const hintEl = getHintElement();
      expect(hintEl.style.display).not.toBe('none');
    });
  });

  describe('state access', () => {
    let harness: RenderResult<FldHintTestHarness>;

    const getHintDebug = () => harness.debugElement.query(By.directive(FldHint));
    const getFldHint = () => getHintDebug().injector.get<FldHint<string>>(FldHint);

    beforeEach(async () => {
      harness = await render(FldHintTestHarness);
    });

    it('should expose field state', () => {
      const fldHint = getFldHint();
      expect(fldHint.state()).toBeDefined();
    });

    it('should expose field value', () => {
      const fldHint = getFldHint();
      expect(fldHint.value()).toBe('test@example.com');
    });
  });

  describe('multiple hints', () => {
    let harness: RenderResult<MultipleHintsHarness>;

    const getAllHintsDebug = () => harness.debugElement.queryAll(By.directive(FldHint));
    const getHintElements = () => getAllHintsDebug().map((el) => el.nativeElement as HTMLElement);

    const getFdr = () => {
      const el = harness.debugElement.query(By.directive(Fdr));
      return el.injector.get<Fdr<string>>(Fdr);
    };

    beforeEach(async () => {
      harness = await render(MultipleHintsHarness);
    });

    it('should find all hint directives', () => {
      const fdr = getFdr();
      expect(fdr.hints().length).toBe(3);
    });

    it('should all share the same hint ID', () => {
      const hintElements = getHintElements();
      const fdr = getFdr();
      const hintId = fdr.hintId();

      // All hints should share the same ID since they're part of the same field
      hintElements.forEach((el) => {
        expect(el.id).toBe(hintId);
      });
    });
  });
});
