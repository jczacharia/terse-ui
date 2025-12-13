import { Component, signal } from '@angular/core';
import { Field, form } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { render, RenderResult } from '@testing-library/angular';
import { Fdr } from './fdr';
import { Fld } from './fld';
import { Frm } from './frm';
import { Lbl } from './lbl';

describe('Lbl', () => {
  type Model = { email: string };

  @Component({
    selector: 'lbl-test-harness',
    imports: [Frm, Fdr, Lbl, Fld, Field],
    template: `
      <form [frm]="form">
        <div fdr>
          <label lbl data-testid="email-label">Email Address</label>
          <input type="email" [field]="form.email" fld data-testid="email-input" />
        </div>
      </form>
    `,
  })
  class LblTestHarness {
    readonly model = signal<Model>({ email: 'test@example.com' });
    readonly form = form(this.model);
  }

  let harness: RenderResult<LblTestHarness>;

  const getLbl = () => {
    const el = harness.debugElement.query(By.css('[data-testid="email-label"]'));
    return el.injector.get<Lbl<string>>(Lbl);
  };

  const getLblElement = () =>
    harness.debugElement.query(By.css('[data-testid="email-label"]'))
      .nativeElement as HTMLLabelElement;

  const getInputElement = () =>
    harness.debugElement.query(By.css('[data-testid="email-input"]'))
      .nativeElement as HTMLInputElement;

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
      const lbl = getLbl();
      const inputElement = getInputElement();

      expect(lbl.fieldId()).toBe(inputElement.id);
    });
  });

  describe('field state access', () => {
    it('should expose field tree node', () => {
      const lbl = getLbl();
      expect(lbl.field()).toBeDefined();
    });

    it('should expose field state', () => {
      const lbl = getLbl();
      expect(lbl.state()).toBeDefined();
      expect(lbl.state().value()).toBe('test@example.com');
    });

    it('should expose field value', () => {
      const lbl = getLbl();
      expect(lbl.value()).toBe('test@example.com');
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
