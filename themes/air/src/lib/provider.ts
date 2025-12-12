import { Provider } from '@angular/core';
import { provideBaseCfg } from '@terse-ui/core';
import { AirBtn } from './btn/air-btn';

export function provideAirTheme(): Provider {
  return [
    provideBaseCfg(AirBtn, () => ({
      styles: {
        base: 'bg-[blue]',
        dynamic: {
          'bg-[green]': (s) => s.hovered(),
        },
      },
    })),
  ];
}
