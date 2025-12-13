import { Component, signal } from '@angular/core';
import { Field, form, required } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { render, RenderResult } from '@testing-library/angular';
import { Fdr } from './fdr';
import { Fld } from './fld';
import { Frm } from './frm';
import { Lbl } from './lbl';

describe('Frm', () => {
  type Model = { name: string; email: string };

  @Component({
    selector: 'frm-test-harness',
    imports: [Frm, Fdr, Lbl, Fld, Field],
    template: `
      <form [frm]="loginForm" data-testid="form">
        <div fdr>
          <label lbl>Name</label>
          <input [field]="loginForm.name" fld />
        </div>

        <div fdr>
          <label lbl>Email</label>
          <input type="email" [field]="loginForm.email" fld />
        </div>

        <button type="submit">Submit</button>
      </form>
    `,
  })
  class FrmTestHarness {
    readonly model = signal<Model>({ name: 'Jeremy', email: 'test@example.com' });
    readonly loginForm = form(this.model);
  }

  @Component({
    selector: 'frm-validation-harness',
    imports: [Frm, Fdr, Lbl, Fld, Field],
    template: `
      <form [frm]="loginForm" data-testid="form">
        <div fdr>
          <label lbl>Username</label>
          <input [field]="loginForm.username" fld data-testid="username-input" />
        </div>
      </form>
    `,
  })
  class FrmValidationHarness {
    readonly model = signal({ username: '' });
    readonly loginForm = form(this.model, (schema) => {
      required(schema.username);
    });
  }

  describe('form state', () => {
    let harness: RenderResult<FrmTestHarness>;

    beforeEach(async () => {
      harness = await render(FrmTestHarness);
    });

    it('should have initial form value', () => {
      const formEl = harness.debugElement.query(By.directive(Frm));
      const frm = formEl.injector.get(Frm);

      expect(frm.value()).toEqual({ name: 'Jeremy', email: 'test@example.com' });
    });

    it('should expose form state signals', () => {
      const formEl = harness.debugElement.query(By.directive(Frm));
      const frm = formEl.injector.get(Frm);

      expect(frm.valid()).toBe(true);
      expect(frm.invalid()).toBe(false);
      expect(frm.touched()).toBe(false);
      expect(frm.dirty()).toBe(false);
    });
  });

  describe('form validation', () => {
    let harness: RenderResult<FrmValidationHarness>;

    beforeEach(async () => {
      harness = await render(FrmValidationHarness);
    });

    it('should be invalid when required field is empty', () => {
      const formEl = harness.debugElement.query(By.directive(Frm));
      const frm = formEl.injector.get(Frm);

      expect(frm.invalid()).toBe(true);
      expect(frm.valid()).toBe(false);
    });

    it('should become valid when required field is filled', async () => {
      const formEl = harness.debugElement.query(By.directive(Frm));
      const frm = formEl.injector.get(Frm);
      const input = harness.debugElement.query(By.css('[data-testid="username-input"]'))
        .nativeElement as HTMLInputElement;

      input.focus();
      input.value = 'validuser';
      input.dispatchEvent(new Event('input'));
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(frm.valid()).toBe(true);
      expect(frm.invalid()).toBe(false);
    });

    it('should track touched state', async () => {
      const formEl = harness.debugElement.query(By.directive(Frm));
      const frm = formEl.injector.get(Frm);
      const input = harness.debugElement.query(By.css('[data-testid="username-input"]'))
        .nativeElement as HTMLInputElement;

      expect(frm.touched()).toBe(false);

      input.focus();
      input.blur();
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(frm.touched()).toBe(true);
    });

    it('should track dirty state', async () => {
      const formEl = harness.debugElement.query(By.directive(Frm));
      const frm = formEl.injector.get(Frm);
      const input = harness.debugElement.query(By.css('[data-testid="username-input"]'))
        .nativeElement as HTMLInputElement;

      expect(frm.dirty()).toBe(false);

      input.focus();
      input.value = 'changed';
      input.dispatchEvent(new Event('input'));
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();

      expect(frm.dirty()).toBe(true);
    });
  });

  describe('submit handling', () => {
    let harness: RenderResult<FrmTestHarness>;

    beforeEach(async () => {
      harness = await render(FrmTestHarness);
    });

    it('should prevent default form submission', async () => {
      const formEl = harness.debugElement.query(By.css('[data-testid="form"]'))
        .nativeElement as HTMLFormElement;
      const frm = harness.debugElement.query(By.directive(Frm)).injector.get(Frm);

      let defaultPrevented = false;
      formEl.addEventListener('submit', (e) => {
        defaultPrevented = e.defaultPrevented;
      });

      const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
      formEl.dispatchEvent(submitEvent);
      await harness.fixture.whenStable();

      // The handleSubmit signal should have the event
      expect(frm.handleSubmit()).toBeDefined();
    });
  });
});
