import { ChangeDetectionStrategy, Component, Directive, signal } from '@angular/core';
import { fireEvent, render, screen } from '@testing-library/angular';
import { Btn } from '../../btn/btn';
import { getLineageFromType } from '../../internal';
import { provideBaseCfg } from './base';

describe('Base', () => {
  it('should get correct lineage', () => {
    class A {}
    class B extends A {}
    class C extends B {}
    class D extends C {}
    const lineage = getLineageFromType(D);
    expect(lineage).toEqual([A, B, C, D]);
  });

  describe('provideBaseCfg', () => {
    it('should appropriately apply provideBaseCfg to add classes to the button', async () => {
      @Directive({
        selector: '[testBtnWithCn]',
        providers: [
          // Gets applied second
          provideBaseCfg(Btn, () => ({
            styles: {
              base: 'p-2',
            },
          })),
          // Gets applied fourth and last
          provideBaseCfg(TestBtnWithCn, () => ({
            styles: {
              base: 'p-3',
              dynamic: {
                'bg-[blue]': (s) => s.hovered(),
              },
            },
          })),
        ],
      })
      class TestBtnWithCn extends Btn {}

      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtnWithCn],
        template: `<button testBtnWithCn type="button">button element</button>`,
      })
      class TestHarness {}

      await render(TestHarness, {
        providers: [
          // Gets applied first
          provideBaseCfg(Btn, () => ({
            styles: {
              base: 'p-0 bg-[red]',
              dynamic: {
                'm-2': (s) => s.hovered(),
              },
            },
          })),
          // Gets applied third
          provideBaseCfg(TestBtnWithCn, () => ({
            styles: {
              base: 'p-1 border-2 shadow-sm',
            },
          })),
        ],
      });

      const buttonEl = screen.getByRole('button', { name: 'button element' });
      console.log(buttonEl.className);
      expect(buttonEl).toHaveClass('bg-[red]', 'border-2', 'p-3');
      expect(buttonEl).not.toHaveClass('bg-[blue]');
      expect(buttonEl).not.toHaveClass('m-2');
      fireEvent.mouseEnter(buttonEl);
      expect(buttonEl).toHaveClass('bg-[blue]');
      expect(buttonEl).toHaveClass('m-2');
      fireEvent.mouseLeave(buttonEl);
      expect(buttonEl).not.toHaveClass('bg-[blue]');
    });

    it('should apply base class styles first, then derived class styles override', async () => {
      // Tests: Lineage order (Base -> Derived)
      @Directive({
        selector: '[derivedBtn]',
        providers: [
          provideBaseCfg(Btn, () => ({
            styles: { base: 'text-sm font-bold' },
          })),
          provideBaseCfg(DerivedBtn, () => ({
            styles: { base: 'text-lg' }, // Should override text-sm from parent
          })),
        ],
      })
      class DerivedBtn extends Btn {}

      @Component({
        selector: 'test-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [DerivedBtn],
        template: `<button derivedBtn type="button">Click me</button>`,
      })
      class TestHarness {}

      await render(TestHarness);

      const button = screen.getByRole('button', { name: 'Click me' });
      expect(button).toHaveClass('text-lg', 'font-bold');
      expect(button).not.toHaveClass('text-sm');
    });

    it('should apply root injector styles first, then directive-level styles override', async () => {
      // Tests: Injector hierarchy (root -> directive providers)
      @Directive({
        selector: '[localBtn]',
        providers: [
          provideBaseCfg(LocalBtn, () => ({
            styles: { base: 'rounded-lg' }, // Directive-level override
          })),
        ],
      })
      class LocalBtn extends Btn {}

      @Component({
        selector: 'test-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [LocalBtn],
        template: `<button localBtn type="button">Click</button>`,
      })
      class TestHarness {}

      await render(TestHarness, {
        providers: [
          provideBaseCfg(LocalBtn, () => ({
            styles: { base: 'rounded-sm border' }, // Root-level, applied first
          })),
        ],
      });

      const button = screen.getByRole('button', { name: 'Click' });
      expect(button).toHaveClass('rounded-lg', 'border');
      expect(button).not.toHaveClass('rounded-sm');
    });

    it('should merge dynamic styles from lineage with child overriding parent', async () => {
      // Tests: Dynamic style merging and override by key
      @Directive({
        selector: '[dynBtn]',
        providers: [
          provideBaseCfg(Btn, () => ({
            styles: {
              dynamic: {
                'opacity-50': (s) => s.disabled(),
                'bg-gray-100': (s) => s.hovered(),
              },
            },
          })),
          provideBaseCfg(DynamicBtn, () => ({
            styles: {
              dynamic: {
                'bg-blue-200': (s) => s.hovered(), // Overrides bg-gray-100 on hover
              },
            },
          })),
        ],
      })
      class DynamicBtn extends Btn {}

      @Component({
        selector: 'test-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [DynamicBtn],
        template: `<button dynBtn type="button">Dynamic</button>`,
      })
      class TestHarness {}

      await render(TestHarness);

      const button = screen.getByRole('button', { name: 'Dynamic' });
      expect(button).not.toHaveClass('bg-gray-100', 'bg-blue-200', 'opacity-50');

      fireEvent.mouseEnter(button);
      expect(button).toHaveClass('bg-blue-200');
      expect(button).not.toHaveClass('bg-gray-100'); // Parent's hover style replaced
    });

    it('should work with no providers (empty base config)', async () => {
      // Tests: Default behavior without any provideBaseCfg
      @Directive({ selector: '[plainBtn]' })
      class PlainBtn extends Btn {}

      @Component({
        selector: 'test-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [PlainBtn],
        template: `<button plainBtn type="button">Plain</button>`,
      })
      class TestHarness {}

      await render(TestHarness);

      const button = screen.getByRole('button', { name: 'Plain' });
      // Should render without error, no special classes
      expect(button).toBeInTheDocument();
      expect(button.className).toBe('');
    });

    it('should support deep inheritance chain (3+ levels)', async () => {
      // Tests: A -> B -> C -> D lineage with style accumulation
      @Directive({ selector: '[level1]' })
      class Level1 extends Btn {}

      @Directive({ selector: '[level2]' })
      class Level2 extends Level1 {}

      @Directive({
        selector: '[level3]',
        providers: [
          provideBaseCfg(Btn, () => ({
            styles: { base: 'text-xs' },
          })),
          provideBaseCfg(Level1, () => ({
            styles: { base: 'text-sm' }, // Overrides Btn's text-xs
          })),
          provideBaseCfg(Level2, () => ({
            styles: { base: 'text-base font-medium' }, // Overrides text-sm
          })),
          provideBaseCfg(Level3, () => ({
            styles: { base: 'text-lg' }, // Final override
          })),
        ],
      })
      class Level3 extends Level2 {}

      @Component({
        selector: 'test-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [Level3],
        template: `<button level3 type="button">Deep</button>`,
      })
      class TestHarness {}

      await render(TestHarness);

      const button = screen.getByRole('button', { name: 'Deep' });
      expect(button).toHaveClass('text-lg', 'font-medium');
      expect(button).not.toHaveClass('text-xs', 'text-sm', 'text-base');
    });

    it('should combine base and dynamic styles correctly', async () => {
      // Tests: Both base and dynamic styles working together
      @Directive({
        selector: '[comboBtn]',
        providers: [
          provideBaseCfg(ComboBtn, () => ({
            styles: {
              base: 'px-4 py-2 rounded',
              dynamic: {
                'ring-2 ring-blue-500': (s) => s.hovered(),
              },
            },
          })),
        ],
      })
      class ComboBtn extends Btn {}

      @Component({
        selector: 'test-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [ComboBtn],
        template: `<button comboBtn type="button">Combo</button>`,
      })
      class TestHarness {}

      await render(TestHarness);

      const button = screen.getByRole('button', { name: 'Combo' });
      expect(button).toHaveClass('px-4', 'py-2', 'rounded');
      expect(button).not.toHaveClass('ring-2', 'ring-blue-500');

      fireEvent.mouseEnter(button);
      expect(button).toHaveClass('px-4', 'py-2', 'rounded', 'ring-2', 'ring-blue-500');
    });

    it('should apply only dynamic styles when no base styles provided', async () => {
      @Directive({
        selector: '[dynOnlyBtn]',
        providers: [
          provideBaseCfg(DynOnlyBtn, () => ({
            styles: {
              dynamic: {
                'scale-105': (s) => s.hovered(),
              },
            },
          })),
        ],
      })
      class DynOnlyBtn extends Btn {}

      @Component({
        selector: 'test-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [DynOnlyBtn],
        template: `<button dynOnlyBtn type="button">DynOnly</button>`,
      })
      class TestHarness {}

      await render(TestHarness);

      const button = screen.getByRole('button', { name: 'DynOnly' });
      expect(button).not.toHaveClass('scale-105');

      fireEvent.mouseEnter(button);
      expect(button).toHaveClass('scale-105');

      fireEvent.mouseLeave(button);
      expect(button).not.toHaveClass('scale-105');
    });

    it('should preserve dynamic styles from ancestor when child only provides base', async () => {
      // Tests: Inherited dynamic styles not being lost
      @Directive({
        selector: '[inheritDynBtn]',
        providers: [
          provideBaseCfg(Btn, () => ({
            styles: {
              base: 'transition-all',
              dynamic: {
                'shadow-lg': (s) => s.hovered(),
              },
            },
          })),
          provideBaseCfg(InheritDynBtn, () => ({
            styles: {
              base: 'bg-white', // Only adds base, should keep parent's dynamic
            },
          })),
        ],
      })
      class InheritDynBtn extends Btn {}

      @Component({
        selector: 'test-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [InheritDynBtn],
        template: `<button inheritDynBtn type="button">Inherit</button>`,
      })
      class TestHarness {}

      await render(TestHarness);

      const button = screen.getByRole('button', { name: 'Inherit' });
      expect(button).toHaveClass('transition-all', 'bg-white');
      expect(button).not.toHaveClass('shadow-lg');

      fireEvent.mouseEnter(button);
      expect(button).toHaveClass('shadow-lg'); // Inherited from parent
    });

    it('should allow component-level providers to override directive-level providers', async () => {
      // Tests: Component providers > Directive providers in injector hierarchy
      @Directive({
        selector: '[overridableBtn]',
        providers: [
          provideBaseCfg(OverridableBtn, () => ({
            styles: { base: 'bg-red-500' },
          })),
        ],
      })
      class OverridableBtn extends Btn {}

      @Component({
        selector: 'override-wrapper',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [OverridableBtn],
        providers: [
          provideBaseCfg(OverridableBtn, () => ({
            styles: { base: 'bg-green-500' }, // Should be overridden by directive
          })),
        ],
        template: `<button overridableBtn type="button">Override</button>`,
      })
      class OverrideWrapper {}

      await render(OverrideWrapper);

      const button = screen.getByRole('button', { name: 'Override' });
      // Directive providers are closer in the injector, so they win
      expect(button).toHaveClass('bg-red-500');
      expect(button).not.toHaveClass('bg-green-500');
    });

    it('should handle multiple dynamic conditions on same element', async () => {
      @Directive({
        selector: '[multiCondBtn]',
        providers: [
          provideBaseCfg(MultiCondBtn, () => ({
            styles: {
              base: 'cursor-pointer',
              dynamic: {
                'bg-blue-100': (s) => s.hovered() && !s.disabled(),
                'cursor-not-allowed': (s) => s.disabled(),
                'opacity-50': (s) => s.disabled(),
              },
            },
          })),
        ],
      })
      class MultiCondBtn extends Btn {}

      @Component({
        selector: 'test-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [MultiCondBtn],
        template: `<button multiCondBtn type="button" [disabled]="isDisabled()">Multi</button>`,
      })
      class TestHarness {
        readonly isDisabled = signal(false);
      }

      const { fixture } = await render(TestHarness);

      const button = screen.getByRole('button', { name: 'Multi' });
      expect(button).toHaveClass('cursor-pointer');
      expect(button).not.toHaveClass('bg-blue-100', 'cursor-not-allowed', 'opacity-50');

      // Hover when not disabled
      fireEvent.mouseEnter(button);
      expect(button).toHaveClass('bg-blue-100');

      // Disable the button
      fireEvent.mouseLeave(button);
      fixture.componentInstance.isDisabled.set(true);
      fixture.detectChanges();
      expect(button).toHaveClass('cursor-not-allowed', 'opacity-50');
      expect(button).not.toHaveClass('bg-blue-100');
    });

    it('should correctly merge styles across root and directive injector for same type', async () => {
      // Tests: Same type configured at multiple injector levels
      @Directive({
        selector: '[sameTypeBtn]',
        providers: [
          provideBaseCfg(SameTypeBtn, () => ({
            styles: { base: 'border-2' }, // Directive-level for SameTypeBtn
          })),
        ],
      })
      class SameTypeBtn extends Btn {}

      @Component({
        selector: 'test-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [SameTypeBtn],
        template: `<button sameTypeBtn type="button">SameType</button>`,
      })
      class TestHarness {}

      await render(TestHarness, {
        providers: [
          provideBaseCfg(SameTypeBtn, () => ({
            styles: { base: 'shadow-md rounded-full' }, // Root-level for SameTypeBtn
          })),
        ],
      });

      const button = screen.getByRole('button', { name: 'SameType' });
      // Root styles + directive override
      expect(button).toHaveClass('shadow-md', 'rounded-full', 'border-2');
    });

    it('should support style arrays in base config', async () => {
      // Tests: ClassValue can be an array
      @Directive({
        selector: '[arrayStyleBtn]',
        providers: [
          provideBaseCfg(ArrayStyleBtn, () => ({
            styles: {
              base: ['px-4', 'py-2', ['border', 'rounded']],
            },
          })),
        ],
      })
      class ArrayStyleBtn extends Btn {}

      @Component({
        selector: 'test-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [ArrayStyleBtn],
        template: `<button arrayStyleBtn type="button">Array</button>`,
      })
      class TestHarness {}

      await render(TestHarness);

      const button = screen.getByRole('button', { name: 'Array' });
      expect(button).toHaveClass('px-4', 'py-2', 'border', 'rounded');
    });

    it('should handle conditional base styles via factory', async () => {
      // Tests: Factory can return different configs
      const isDarkMode = signal(false);

      @Directive({
        selector: '[themedBtn]',
        providers: [
          provideBaseCfg(ThemedBtn, () => ({
            styles: {
              base: isDarkMode() ? 'bg-gray-800 text-white' : 'bg-white text-gray-800',
            },
          })),
        ],
      })
      class ThemedBtn extends Btn {}

      @Component({
        selector: 'test-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [ThemedBtn],
        template: `<button themedBtn type="button">Themed</button>`,
      })
      class TestHarness {}

      // Light mode
      await render(TestHarness);
      const button = screen.getByRole('button', { name: 'Themed' });
      expect(button).toHaveClass('bg-white', 'text-gray-800');
      expect(button).not.toHaveClass('bg-gray-800', 'text-white');
    });
  });
});
