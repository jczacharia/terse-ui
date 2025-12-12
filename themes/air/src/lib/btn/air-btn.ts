import { Directive } from '@angular/core';
import { Btn, provideBaseCfg } from '@terse-ui/core';

@Directive({
  selector: '[airBtn]',
  providers: [
    provideBaseCfg(AirBtn, () => ({
      styles: {
        base: 'bg-[blue]',
        dynamic: {
          'bg-[green]': (s) => s.hovered(),
        },
      },
    })),
  ],
})
export class AirBtn extends Btn {}
