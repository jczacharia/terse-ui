import { ChangeDetectionStrategy, Component, Directive } from '@angular/core';
import { Btn } from '@terse-ui/core';

@Directive({ selector: '[appBtn]' })
export class AppBtn extends Btn {}

@Component({
  selector: 'app-btn-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AppBtn],
  styles: `
    .c-color {
      background-color: rgb(255, 0, 0);
    }
    .c-color:hover {
      background-color: rgb(0, 255, 0);
    }
  `,
  template: `
    <div class="c-color">control</div>
    <span class="bg-[red] hover:bg-[green]">tw-control</span>
    <button appBtn type="button">button</button>
  `,
})
export default class BtnPage {}
