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

describe('Multiple Forms on Same Page', () => {
  type LoginModel = { email: string; password: string };
  type SignupModel = { email: string; password: string; name: string };

  @Component({
    selector: 'multi-form-test-harness',
    imports: [Frm, Fdr, Lbl, Fld, FldErr, FldHint, Field],
    template: `
      <!-- Login Form -->
      <form [frm]="loginForm">
        <div fdr>
          <label lbl>Email</label>
          <input type="email" [field]="loginForm.email" fld />
          <span fldHint>Enter your login email</span>
          @for (error of loginForm.email().errors(); track $index) {
            <span [fldErr]="error">{{ error.message }}</span>
          }
        </div>
        <div fdr>
          <label lbl>Password</label>
          <input type="password" [field]="loginForm.password" fld />
        </div>
      </form>

      <!-- Signup Form (same field names!) -->
      <form [frm]="signupForm">
        <div fdr>
          <label lbl>Name</label>
          <input [field]="signupForm.name" fld />
        </div>
        <div fdr>
          <label lbl>Email</label>
          <input type="email" [field]="signupForm.email" fld />
          <span fldHint>Enter your signup email</span>
          @for (error of signupForm.email().errors(); track $index) {
            <span [fldErr]="error">{{ error.message }}</span>
          }
        </div>
        <div fdr>
          <label lbl>Password</label>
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

      console.log('All input IDs:', ids);
      console.log('Unique count:', uniqueIds.size, 'Total count:', ids.length);

      // This test will FAIL if IDs conflict
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should have unique for attributes for all labels on the page', () => {
      const allLabels = harness.debugElement
        .queryAll(By.directive(Lbl))
        .map((el) => el.nativeElement as HTMLLabelElement);

      const forAttrs = allLabels.map((label) => label.getAttribute('for'));
      const uniqueForAttrs = new Set(forAttrs);

      console.log('All label for attributes:', forAttrs);
      console.log('Unique count:', uniqueForAttrs.size, 'Total count:', forAttrs.length);

      // This test will FAIL if label associations conflict
      expect(uniqueForAttrs.size).toBe(forAttrs.length);
    });

    it('should have unique IDs for all hints on the page', () => {
      const allHints = harness.debugElement
        .queryAll(By.directive(FldHint))
        .map((el) => el.nativeElement as HTMLElement);

      const ids = allHints.map((hint) => hint.id);
      const uniqueIds = new Set(ids);

      console.log('All hint IDs:', ids);
      console.log('Unique count:', uniqueIds.size, 'Total count:', ids.length);

      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should have unique IDs for all errors on the page', () => {
      const allErrors = harness.debugElement
        .queryAll(By.directive(FldErr))
        .map((el) => el.nativeElement as HTMLElement);

      const ids = allErrors.map((err) => err.id);
      const uniqueIds = new Set(ids);

      console.log('All error IDs:', ids);
      console.log('Unique count:', uniqueIds.size, 'Total count:', ids.length);

      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should have unique IDs for all Fdr containers on the page', () => {
      const allFdrs = harness.debugElement
        .queryAll(By.directive(Fdr))
        .map((el) => el.nativeElement as HTMLElement);

      const ids = allFdrs.map((fdr) => fdr.id);
      const uniqueIds = new Set(ids);

      console.log('All Fdr IDs:', ids);
      console.log('Unique count:', uniqueIds.size, 'Total count:', ids.length);

      expect(uniqueIds.size).toBe(ids.length);
    });
  });

  describe('label-input association', () => {
    it('should correctly associate each label with its input in same Fdr', () => {
      const allLabels = harness.debugElement
        .queryAll(By.directive(Lbl))
        .map((el) => el.nativeElement as HTMLLabelElement);

      for (const label of allLabels) {
        const forAttr = label.getAttribute('for');
        const associatedInput = document.getElementById(forAttr!);

        // Label should have an associated input
        expect(associatedInput).not.toBeNull();

        // Verify the input is within the same Fdr as the label
        const labelFdr = label.closest('[fdr]');
        const inputFdr = associatedInput?.closest('[fdr]');

        expect(labelFdr).toBe(inputFdr);
      }
    });
  });

  describe('aria-describedby association', () => {
    it('should correctly link inputs to their hints in same Fdr', () => {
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
              // Verify the referenced element is within the same Fdr as the input
              const inputFdr = input.closest('[fdr]');
              const refFdr = element.closest('[fdr]');

              expect(inputFdr).toBe(refFdr);
            }
          }
        }
      }
    });
  });
});
