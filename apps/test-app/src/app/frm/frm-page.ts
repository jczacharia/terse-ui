import { Component, signal } from "@angular/core";
import { Frm, FdR, Lbl, Fld,  } from "@terse-ui/forms";
import { Field, form } from '@angular/forms/signals';

type Model = { name: string; age: number };

@Component({
  selector: 'frm-harness',
  imports: [Frm, FdR, Lbl, Fld, Field],
  template: `
    <form [frm]="frm">
      <div fdr>
        <label lbl>Name</label>
        <input [field]="frm.name" fld />
      </div>

      <div fdr>
        <label lbl>Age</label>
        <input type="number" [field]="frm.age" fld />
      </div>

      <button type="submit">Submit</button>
    </form>
  `,
})
export default  class FrmPage {
  readonly model = signal<Model>({ name: 'Jeremy', age: 30 });
  readonly frm = form(this.model);
}
