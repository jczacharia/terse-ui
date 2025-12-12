import { Component, DebugElement, Predicate, signal, Type } from '@angular/core';
import { Field, form } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { render, RenderResult } from '@testing-library/angular';
import { Frm, Fld, FdR, Lbl } from './frm';

describe('Frm', () => {
  type Model = { name: string; age: number };

  @Component({
    selector: 'frm-harness',
    imports: [Frm, FdR, Lbl, Fld, Field],
    template: `
      <form [frm]="form">
        <div fdr>
          <label lbl>Name</label>
          <input [field]="form.name" fld />
        </div>

        <div fdr>
          <label lbl>Age</label>
          <input type="number" [field]="form.age" fld />
        </div>

        <button type="submit">Submit</button>
      </form>
    `,
  })
  class FrmHarness {
    readonly model = signal<Model>({ name: 'Jeremy', age: 30 });
    readonly form = form(this.model);
  }

  describe('initial values', () => {
    let harness: RenderResult<FrmHarness>;

    const queryAll = (q: Predicate<DebugElement>) => harness.debugElement.queryAll(q);
    const getDirs = <T>(t: Type<T>, i: number) => queryAll(By.directive(t))[i].injector.get<T>(t);

    const frm = () => getDirs<Frm<Model>>(Frm, 0);

    const nameFdR = () => getDirs<FdR<Model['name']>>(FdR, 0);
    const nameLbl = () => getDirs<Lbl<Model['name']>>(Lbl, 0);
    const nameFld = () => getDirs<Fld<Model['name']>>(Fld, 0);

    const ageFdR = () => getDirs<FdR<Model['age']>>(FdR, 1);
    const ageLbl = () => getDirs<Lbl<Model['age']>>(Lbl, 1);
    const ageFld = () => getDirs<Fld<Model['age']>>(Fld, 1);

    beforeEach(async () => {
      harness = await render(FrmHarness);
    });

    it('should have initial form values', async () => {
      expect(frm().value()).toEqual({ name: 'Jeremy', age: 30 });
      expect(nameFdR().value()).toEqual('Jeremy');
      expect(ageFdR().value()).toEqual(30);
    });

    it('should have proper labels with ids', () => {
      const nameName = nameFld().state().name();
      expect(nameLbl().elementRef.nativeElement.getAttribute('for')).toEqual(nameName);
      expect(nameFld().elementRef.nativeElement.id).toEqual(nameName);

      const ageName = ageFld().state().name();
      expect(ageLbl().elementRef.nativeElement.getAttribute('for')).toEqual(ageName);
      expect(ageFld().elementRef.nativeElement.id).toEqual(ageName);
    });
  });
});
