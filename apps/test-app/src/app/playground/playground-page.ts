import { ChangeDetectionStrategy, Component, Directive } from '@angular/core';
import { Btn } from '@terse-ui/core';

@Directive({
  selector: '[appPlayBtn]',
  // providers: [
  //   provideBaseCfg(AppPlayBtn, () => ({
  //     styles: {
  //       base: 'bg-[blue]',
  //       dynamic: {
  //         'bg-[green]': (s) => s.hovered(),
  //       },
  //     },
  //   })),
  // ],
})
export class AppPlayBtn extends Btn {}

@Component({
  selector: 'app-playground-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AppPlayBtn],
  template: `<button appPlayBtn type="button">MyButton</button>`,
})
export default class PlaygroundPage {}
