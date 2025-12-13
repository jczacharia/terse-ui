import {
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  InjectionToken,
  Injector,
  input,
  Provider,
  Renderer2,
  runInInjectionContext,
  Signal,
  Type,
} from '@angular/core';
import type { ClassValue } from 'clsx';
import { cn } from '../cn';
import { getLineageFromType, Obj } from '../internal';

export type BaseDynStyles<T extends Base> = Record<string, (dir: T) => boolean>;

export type BaseCfg<T extends Base> = {
  styles?: {
    base?: ClassValue;
    dynamic?: BaseDynStyles<T>;
  };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const baseCfgTokens = new WeakMap<Type<Base>, InjectionToken<BaseCfg<any>>>();

function getOrCreateBaseCfgToken<T extends Base>(type: Type<T>): InjectionToken<BaseCfg<T>> {
  let token = baseCfgTokens.get(type);
  if (!token) {
    token = new InjectionToken<BaseCfg<T>>(`BASE_CFG_${type.name}`);
    baseCfgTokens.set(type, token);
  }
  return token;
}

export function provideBaseCfg<T extends Base>(
  dirType: Type<T>,
  factory: () => BaseCfg<T>,
): Provider {
  const token = getOrCreateBaseCfgToken(dirType);
  return {
    provide: token,
    useFactory: (): BaseCfg<T> => {
      const injector = inject(Injector);
      let cfg = runInInjectionContext(injector, factory);

      const lineage = getLineageFromType(dirType);

      for (let i = 0; i < lineage.length; i++) {
        const ancestor = lineage[i];
        const ancestorToken = getOrCreateBaseCfgToken(ancestor);
        const ancestorCfg = inject<BaseCfg<T>>(ancestorToken, {
          optional: true,
          skipSelf: i === lineage.length - 1,
        });
        if (ancestorCfg) {
          cfg = {
            styles: {
              base: cn(ancestorCfg.styles?.base, cfg.styles?.base),
              dynamic: {
                ...ancestorCfg.styles?.dynamic,
                ...cfg.styles?.dynamic,
              },
            },
          };
        }
      }

      return cfg;
    },
  };
}

@Directive({
  host: {
    '[class]': 'classes()',
  },
})
export class Base {
  readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly injector = inject(Injector);
  readonly renderer = inject(Renderer2);
  readonly destroyRef = inject(DestroyRef);

  private readonly _cfg = inject(getOrCreateBaseCfgToken(Object.getPrototypeOf(this).constructor), {
    optional: true,
  });

  private readonly _stylesDynComputes: Signal<string | undefined>[] = Obj.entries(
    this._cfg?.styles?.dynamic ?? {},
  ).map(([key, value]) => computed(() => (value(this as any) ? key : undefined)));

  protected readonly class = input<ClassValue>('');

  protected readonly classes = computed(() =>
    cn(
      this._cfg?.styles?.base,
      this._stylesDynComputes.map((v) => v()),
      this.class(),
    ),
  );


  protected getAttr(attr: string): string | null;
  protected getAttr<T>(attr: string, parseFn: (value: string | null) => T): T;
  protected getAttr<T>(attr: string, parseFn?: (value: string | null) => T): T {
    const value = this.elementRef.nativeElement.getAttribute(attr);
    return parseFn ? parseFn(value) : (value as unknown as T);
  }

  protected hasAttr(attr: string): boolean {
    return this.elementRef.nativeElement.hasAttribute(attr);
  }

  protected hasTagName(tagName: string): boolean {
    return (
      this.elementRef.nativeElement.tagName.trim().toLowerCase() === tagName.trim().toLowerCase()
    );
  }
}
