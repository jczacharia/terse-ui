import { Component, signal } from '@angular/core';
import { Field, form } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { render, RenderResult } from '@testing-library/angular';
import { FldCtr } from './fld-ctr';
import { Fld } from './fld';
import { Frm } from './frm';
import { FldLbl } from './fld-lbl';

describe('FldLbl', () => {
  type Model = { email: string };

  @Component({
    selector: 'fldLbl-test-harness',
    imports: [Frm, FldCtr, FldLbl, Fld, Field],
    template: `
      <form [frm]="form">
        <div fldCtr>
          <label fldLbl>Email Address</label>
          <input type="email" [field]="form.email" fld />
        </div>
      </form>
    `,
  })
  class LblTestHarness {
    readonly model = signal<Model>({ email: 'test@example.com' });
    readonly form = form(this.model);
  }

  let harness: RenderResult<LblTestHarness>;

  const getLblDebug = () => harness.debugElement.query(By.directive(FldLbl));
  const getLbl = () => getLblDebug().injector.get<FldLbl<string>>(FldLbl);
  const getLblElement = () => getLblDebug().nativeElement as HTMLLabelElement;

  const getFldDebug = () => harness.debugElement.query(By.directive(Fld));
  const getInputElement = () => getFldDebug().nativeElement as HTMLInputElement;

  beforeEach(async () => {
    harness = await render(LblTestHarness);
  });

  describe('for attribute', () => {
    it('should set for attribute to match field ID', () => {
      const lblElement = getLblElement();
      const inputElement = getInputElement();

      expect(lblElement.getAttribute('for')).toBe(inputElement.id);
    });

    it('should have the correct fieldId signal', () => {
      const fldLbl = getLbl();
      const inputElement = getInputElement();

      expect(fldLbl.fieldId()).toBe(inputElement.id);
    });
  });

  describe('field state access', () => {
    it('should expose field tree node', () => {
      const fldLbl = getLbl();
      expect(fldLbl.field()).toBeDefined();
    });

    it('should expose field state', () => {
      const fldLbl = getLbl();
      expect(fldLbl.state()).toBeDefined();
      expect(fldLbl.state().value()).toBe('test@example.com');
    });

    it('should expose field value', () => {
      const fldLbl = getLbl();
      expect(fldLbl.value()).toBe('test@example.com');
    });
  });

  describe('a11y', () => {
    it('should create proper label-input association for accessibility', () => {
      const lblElement = getLblElement();
      const inputElement = getInputElement();

      // The for/id association is the key a11y requirement
      expect(lblElement.htmlFor).toBe(inputElement.id);
      expect(inputElement.id).toBeTruthy();
    });
  });
});
