import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { CnPipe } from './cn-pipe';

// Test component to host the pipe
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CnPipe],
  template: `
    <div>{{ value | cn }}</div>
  `,
})
class TestComponent {
  value: any = [];
}

function setup() {
  const fixture = TestBed.configureTestingModule({
    imports: [CnPipe],
  }).createComponent(TestComponent);

  return { fixture, component: fixture.componentRef.instance };
}

describe('CnPipe', () => {
  it('should be created', () => {
    const { fixture } = setup();
    expect(fixture.nativeElement).toBeTruthy();
  });

  describe('Basic Functionality', () => {
    it('should transform empty array to empty string', () => {
      const { fixture, component } = setup();
      component.value = [];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('');
    });

    it('should transform single class string', () => {
      const { fixture, component } = setup();
      component.value = ['bg-red-500'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('bg-red-500');
    });

    it('should transform multiple class strings', () => {
      const { fixture, component } = setup();
      component.value = ['bg-red-500', 'text-white', 'p-4'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('bg-red-500 text-white p-4');
    });
  });

  describe('Tailwind Class Merging', () => {
    it('should merge conflicting background classes (later wins)', () => {
      const { fixture, component } = setup();
      component.value = ['bg-red-500', 'bg-blue-500'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('bg-blue-500');
    });

    it('should merge conflicting text color classes', () => {
      const { fixture, component } = setup();
      component.value = ['text-red-500', 'text-blue-500', 'text-green-500'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('text-green-500');
    });

    it('should merge conflicting padding classes', () => {
      const { fixture, component } = setup();
      component.value = ['p-2', 'p-4', 'px-6'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('p-4 px-6');
    });

    it('should merge conflicting margin classes', () => {
      const { fixture, component } = setup();
      component.value = ['m-2', 'm-4', 'mx-6', 'my-8'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('m-4 mx-6 my-8');
    });

    it('should merge conflicting width and height classes', () => {
      const { fixture, component } = setup();
      component.value = ['w-full', 'w-1/2', 'h-screen', 'h-64'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('w-1/2 h-64');
    });
  });

  describe('ClassValue Input Types', () => {
    it('should handle string input', () => {
      const { fixture, component } = setup();
      component.value = 'bg-red-500 text-white';
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('bg-red-500 text-white');
    });

    it('should handle array of strings', () => {
      const { fixture, component } = setup();
      component.value = ['bg-red-500', 'text-white', 'p-4'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('bg-red-500 text-white p-4');
    });

    it('should handle object with boolean values', () => {
      const { fixture, component } = setup();
      component.value = {
        'bg-red-500': true,
        'text-white': true,
        hidden: false,
        'p-4': true,
      };
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('bg-red-500 text-white p-4');
    });

    it('should handle mixed array with strings and objects', () => {
      const { fixture, component } = setup();
      component.value = ['bg-red-500', { 'text-white': true, hidden: false }, 'p-4'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('bg-red-500 text-white p-4');
    });

    it('should handle nested arrays', () => {
      const { fixture, component } = setup();
      component.value = [
        ['bg-red-500', 'text-white'],
        ['p-4', 'rounded'],
      ];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('bg-red-500 text-white p-4 rounded');
    });

    it('should handle undefined and null values and conditional classes', () => {
      const { fixture, component } = setup();
      const truthy = true;
      const falsy = false;
      component.value = [
        'bg-red-500',
        null,
        undefined,
        truthy && 'dark:bg-blue-500',
        falsy && 'md:bg-green-500',
        'text-white',
      ];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe(
        'bg-red-500 dark:bg-blue-500 text-white',
      );
    });
  });

  describe('Complex Tailwind Merging Scenarios', () => {
    it('should handle responsive classes correctly', () => {
      const { fixture, component } = setup();
      component.value = ['bg-red-500', 'md:bg-blue-500', 'lg:bg-green-500'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe(
        'bg-red-500 md:bg-blue-500 lg:bg-green-500',
      );
    });

    it('should merge hover states correctly', () => {
      const { fixture, component } = setup();
      component.value = ['bg-red-500', 'hover:bg-blue-500', 'hover:bg-green-500'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('bg-red-500 hover:bg-green-500');
    });

    it('should handle focus states correctly', () => {
      const { fixture, component } = setup();
      component.value = ['ring-2', 'ring-red-500', 'focus:ring-blue-500', 'focus:ring-green-500'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe(
        'ring-2 ring-red-500 focus:ring-green-500',
      );
    });

    it('should merge dark mode classes correctly', () => {
      const { fixture, component } = setup();
      component.value = ['bg-white', 'dark:bg-gray-800', 'dark:bg-gray-900'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('bg-white dark:bg-gray-900');
    });

    it('should handle arbitrary values correctly', () => {
      const { fixture, component } = setup();
      component.value = ['bg-[#ff0000]', 'bg-[#00ff00]', 'text-[14px]'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('bg-[#00ff00] text-[14px]');
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle empty strings in array', () => {
      const { fixture, component } = setup();
      component.value = ['bg-red-500', '', 'text-white', '   '];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('bg-red-500 text-white');
    });

    it('should handle duplicate classes', () => {
      const { fixture, component } = setup();
      component.value = ['bg-red-500', 'bg-red-500', 'text-white', 'text-white'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe('bg-red-500 text-white');
    });

    it('should handle special characters in class names', () => {
      const { fixture, component } = setup();
      component.value = ['bg-red-500/50', 'text-white/75', 'shadow-lg/25'];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe(
        'bg-red-500/50 text-white/75 shadow-lg/25',
      );
    });
  });

  describe('Integration with clsx and cn', () => {
    it('should properly integrate clsx conditional logic', () => {
      const { fixture, component } = setup();
      component.value = [
        'base-class',
        {
          'conditional-class': true,
          'hidden-class': false,
        },
        'final-class',
      ];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe(
        'base-class conditional-class final-class',
      );
    });

    it('should handle complex conditional scenarios', () => {
      const { fixture, component } = setup();
      const isActive = true;
      const isDisabled = false;

      component.value = [
        'btn',
        {
          'btn-active': isActive,
          'btn-disabled': isDisabled,
          'btn-primary': true,
        },
        'px-4 py-2',
      ];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe(
        'btn btn-active btn-primary px-4 py-2',
      );
    });
  });

  describe('Real-world Usage Scenarios', () => {
    it('should handle button variant classes', () => {
      const { fixture, component } = setup();
      component.value = [
        'inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md',
        'bg-blue-600 hover:bg-blue-700',
        'bg-red-600 hover:bg-red-700',
        'text-white',
        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
      ];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe(
        'inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md bg-red-600 hover:bg-red-700 text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
      );
    });

    it('should handle card component classes', () => {
      const { fixture, component } = setup();
      component.value = [
        'bg-white rounded-lg shadow',
        'p-4',
        'p-6',
        'border border-gray-200',
        'hover:shadow-lg transition-shadow duration-200',
      ];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe(
        'bg-white rounded-lg shadow p-6 border border-gray-200 hover:shadow-lg transition-shadow duration-200',
      );
    });

    it('should handle form input classes with states', () => {
      const { fixture, component } = setup();
      component.value = [
        'block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm',
        'focus:outline-none focus:ring-blue-500 focus:border-blue-500',
        'border-red-300 focus:ring-red-500 focus:border-red-500',
        'text-sm',
      ];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe(
        'block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none border-red-300 focus:ring-red-500 focus:border-red-500 text-sm',
      );
    });

    it('should handle responsive grid layout classes', () => {
      const { fixture, component } = setup();
      component.value = [
        'grid',
        'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
        'gap-4',
        'gap-6',
        'p-4',
      ];
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent?.trim()).toBe(
        'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-4',
      );
    });
  });

  describe('Direct Pipe Testing', () => {
    it('should work when used directly', () => {
      const pipe = new CnPipe();

      const result = pipe.transform(['bg-red-500', 'bg-blue-500']);
      expect(result).toBe('bg-blue-500');
    });

    it('should handle empty arrays directly', () => {
      const pipe = new CnPipe();

      const result = pipe.transform([]);
      expect(result).toBe('');
    });

    it('should handle string inputs directly', () => {
      const pipe = new CnPipe();

      const result = pipe.transform(['bg-red-500', 'text-white']); // Use array for type safety
      expect(result).toBe('bg-red-500 text-white');
    });
  });
});
