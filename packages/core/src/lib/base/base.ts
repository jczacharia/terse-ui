import {
  afterNextRender,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  InjectionToken,
  Injector,
  input,
  isDevMode,
  Provider,
  Renderer2,
  runInInjectionContext,
  Signal,
  Type,
} from '@angular/core';
import type { ClassValue } from 'clsx';
import { cn } from '../cn';
import { getLineageFromType, Obj } from '../internal';

export type BaseDynStyles<T extends Base<T>> = Record<string, (dir: T) => boolean>;

export type BaseCfg<T extends Base<T>> = {
  styles?: {
    base?: ClassValue;
    dynamic?: BaseDynStyles<T>;
  };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const baseCfgTokens = new WeakMap<Type<Base<any>>, InjectionToken<BaseCfg<any>>>();

function getOrCreateBaseCfgToken<T extends Base<T>>(type: Type<T>): InjectionToken<BaseCfg<T>> {
  let token = baseCfgTokens.get(type);
  if (!token) {
    token = new InjectionToken<BaseCfg<T>>(`BASE_CFG_${type.name}`);
    baseCfgTokens.set(type, token);
  }
  return token;
}

export function provideBaseCfg<T extends Base<T>>(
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

/**
 * Global counter for generating unique test IDs.
 */
let testIdCounter = 0;

/**
 * Generates a unique test ID with a predictable pattern.
 *
 * Pattern: `[DirectiveName]-[counter]` or uses element's existing ID if available.
 *
 * @param directiveName - The name of the directive class
 * @param existingId - An existing ID on the element (if any)
 * @returns A unique test ID string
 */
function generateTestId(directiveName: string, existingId?: string | null): string {
  if (existingId) {
    return `${directiveName}:${existingId}`;
  }
  return `${directiveName}:${++testIdCounter}`;
}

@Directive({
  host: {
    '[class]': 'classes()',
  },
})
export class Base<T extends Base<T>> {
  readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly injector = inject(Injector);
  readonly renderer = inject(Renderer2);
  readonly destroyRef = inject(DestroyRef);

  private readonly _cfg = inject(
    getOrCreateBaseCfgToken<T>(Object.getPrototypeOf(this).constructor),
    { optional: true },
  );

  private readonly _stylesDynComputes: Signal<string | undefined>[] = Obj.entries(
    this._cfg?.styles?.dynamic ?? {},
  ).map(([key, value]) => computed(() => (value(this as unknown as T) ? key : undefined)));

  protected readonly class = input<ClassValue>('');

  protected readonly classes = computed(() =>
    cn(
      this._cfg?.styles?.base,
      this._stylesDynComputes.map((v) => v()),
      this.class(),
    ),
  );

  /**
   * The directive name for this instance (class name).
   * Used for generating predictable test IDs.
   */
  protected readonly directiveName: string = Object.getPrototypeOf(this).constructor.name;

  constructor() {
    // Only set data-testid in development mode
    if (isDevMode()) {
      afterNextRender({
        write: () => {
          this._setupTestId();
        },
      });
    }
  }

  /**
   * Sets up the `data-testid` attribute in dev mode.
   *
   * ## Test ID Pattern
   *
   * The pattern is: `[DirectiveName]:[id-or-counter]`
   *
   * Examples:
   * - `Fld:fdr-1-field` - A field directive with an existing ID
   * - `Btn:3` - A button directive with no ID (uses counter)
   * - `Frm:login-form` - A form directive with an existing ID
   *
   * ## Multiple Directives
   *
   * When multiple terse-ui directives are on the same element,
   * the test ID will show all directive names separated by `+`:
   *
   * - `Fld+CustomDir:fdr-1-field`
   *
   * This allows you to:
   * 1. Identify exactly which directives are on an element
   * 2. Use the element's semantic ID for selection
   * 3. Have predictable selectors for tests
   *
   * ## Usage in Tests
   *
   * ```typescript
   * // Select by exact test ID
   * getByTestId('Fld:fdr-1-field')
   *
   * // Select all instances of a directive type
   * queryAll('[data-testid^="Fld:"]')
   *
   * // Select by ID portion
   * queryAll('[data-testid$=":login-email"]')
   * ```
   */
  private _setupTestId(): void {
    const element = this.elementRef.nativeElement;
    const existingTestId = element.getAttribute('data-testid');
    const elementId = element.id || null;

    if (existingTestId) {
      // If there's already a test ID, append our directive name
      // This handles multiple terse-ui directives on the same element
      const [existingNames, existingIdPart] = existingTestId.split(':');
      const newNames = `${existingNames}+${this.directiveName}`;
      element.setAttribute('data-testid', `${newNames}:${existingIdPart}`);
    } else {
      // Generate new test ID
      const testId = generateTestId(this.directiveName, elementId);
      element.setAttribute('data-testid', testId);
    }
  }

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
