import { Component, signal } from '@angular/core';
import { Field, form, required } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { render, RenderResult } from '@testing-library/angular';
import { Fld } from './fld';
import { FldCtr } from './fld-ctr';
import { FldErr } from './fld-err';
import { FldHint } from './fld-hint';
import { FldLbl } from './fld-lbl';
import { Frm } from './frm';

describe('Multiple Forms on Same Page', () => {
  type LoginModel = { email: string; password: string };
  type SignupModel = { email: string; password: string; name: string };

  @Component({
    selector: 'multi-form-test-harness',
    imports: [Frm, FldCtr, FldLbl, Fld, FldErr, FldHint, Field],
    template: `
      <!-- Login Form -->
      <form [frm]="loginForm">
        <div fldCtr>
          <label fldLbl>Email</label>
          <input type="email" [field]="loginForm.email" fld />
          <span fldHint>Enter your login email</span>
          @for (error of loginForm.email().errors(); track $index) {
            <span [fldErr]="error">{{ error.message }}</span>
          }
        </div>
        <div fldCtr>
          <label fldLbl>Password</label>
          <input type="password" [field]="loginForm.password" fld />
        </div>
      </form>

      <!-- Signup Form (same field names!) -->
      <form [frm]="signupForm">
        <div fldCtr>
          <label fldLbl>Name</label>
          <input [field]="signupForm.name" fld />
        </div>
        <div fldCtr>
          <label fldLbl>Email</label>
          <input type="email" [field]="signupForm.email" fld />
          <span fldHint>Enter your signup email</span>
          @for (error of signupForm.email().errors(); track $index) {
            <span [fldErr]="error">{{ error.message }}</span>
          }
        </div>
        <div fldCtr>
          <label fldLbl>Password</label>
          <input type="password" [field]="signupForm.password" fld />
        </div>
      </form>
    `,
  })
  class MultiFormTestHarness {
    readonly loginModel = signal<LoginModel>({ email: '', password: '' });
    readonly loginForm = form(this.loginModel, (schema) => {
      required(schema.email, { message: 'Login email is required' });
      required(schema.password, { message: 'Login password is required' });
    });

    readonly signupModel = signal<SignupModel>({ email: '', password: '', name: '' });
    readonly signupForm = form(this.signupModel, (schema) => {
      required(schema.name, { message: 'Name is required' });
      required(schema.email, { message: 'Signup email is required' });
      required(schema.password, { message: 'Signup password is required' });
    });
  }

  let harness: RenderResult<MultiFormTestHarness>;

  beforeEach(async () => {
    harness = await render(MultiFormTestHarness);
  });

  describe('ID uniqueness', () => {
    it('should have unique IDs for all inputs on the page', () => {
      const allInputs = harness.debugElement
        .queryAll(By.directive(Fld))
        .map((el) => el.nativeElement as HTMLInputElement);

      const ids = allInputs.map((input) => input.id);
      const uniqueIds = new Set(ids);

      // This test will FAIL if IDs conflict
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should have unique for attributes for all labels on the page', () => {
      const allLabels = harness.debugElement
        .queryAll(By.directive(FldLbl))
        .map((el) => el.nativeElement as HTMLLabelElement);

      const forAttrs = allLabels.map((label) => label.getAttribute('for'));
      const uniqueForAttrs = new Set(forAttrs);

      // This test will FAIL if label associations conflict
      expect(uniqueForAttrs.size).toBe(forAttrs.length);
    });

    it('should have unique IDs for all hints on the page', () => {
      const allHints = harness.debugElement
        .queryAll(By.directive(FldHint))
        .map((el) => el.nativeElement as HTMLElement);

      const ids = allHints.map((hint) => hint.id);
      const uniqueIds = new Set(ids);

      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should have unique IDs for all errors on the page', () => {
      const allErrors = harness.debugElement
        .queryAll(By.directive(FldErr))
        .map((el) => el.nativeElement as HTMLElement);

      const ids = allErrors.map((err) => err.id);
      const uniqueIds = new Set(ids);

      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should have unique IDs for all FldCtr containers on the page', () => {
      const allFdrs = harness.debugElement
        .queryAll(By.directive(FldCtr))
        .map((el) => el.nativeElement as HTMLElement);

      const ids = allFdrs.map((fldCtr) => fldCtr.id);
      const uniqueIds = new Set(ids);

      expect(uniqueIds.size).toBe(ids.length);
    });
  });

  describe('label-input association', () => {
    it('should correctly associate each label with its input in same FldCtr', () => {
      const allLabels = harness.debugElement
        .queryAll(By.directive(FldLbl))
        .map((el) => el.nativeElement as HTMLLabelElement);

      for (const label of allLabels) {
        const forAttr = label.getAttribute('for');
        const associatedInput = document.getElementById(forAttr!);

        // Label should have an associated input
        expect(associatedInput).not.toBeNull();

        // Verify the input is within the same FldCtr as the label
        const labelFdr = label.closest('[fldCtr]');
        const inputFdr = associatedInput?.closest('[fldCtr]');

        expect(labelFdr).toBe(inputFdr);
      }
    });
  });

  describe('aria-describedby association', () => {
    it('should correctly link inputs to their hints in same FldCtr', () => {
      const allInputs = harness.debugElement
        .queryAll(By.directive(Fld))
        .map((el) => el.nativeElement as HTMLInputElement);

      for (const input of allInputs) {
        const ariaDescribedBy = input.getAttribute('aria-describedby');
        if (ariaDescribedBy) {
          const ids = ariaDescribedBy.split(' ');
          for (const id of ids) {
            const element = document.getElementById(id);
            if (element) {
              // Verify the referenced element is within the same FldCtr as the input
              const inputFdr = input.closest('[fldCtr]');
              const refFdr = element.closest('[fldCtr]');

              expect(inputFdr).toBe(refFdr);
            }
          }
        }
      }
    });
  });
});
