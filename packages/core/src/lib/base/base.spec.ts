import { Component, Directive, isDevMode } from '@angular/core';
import { By } from '@angular/platform-browser';
import { render, RenderResult } from '@testing-library/angular';
import { Base } from './base';

describe('Base', () => {
  describe('data-testid generation', () => {
    @Directive({
      selector: '[testDirective]',
    })
    class TestDirective extends Base<TestDirective> {}

    @Component({
      selector: 'test-harness',
      imports: [TestDirective],
      template: `
        <div testDirective data-testid="manual-test-id"></div>
        <div testDirective id="element-with-id"></div>
        <div testDirective></div>
      `,
    })
    class TestHarness {}

    let harness: RenderResult<TestHarness>;

    beforeEach(async () => {
      harness = await render(TestHarness);
      // Wait for afterNextRender to complete
      await harness.fixture.whenStable();
      harness.fixture.detectChanges();
    });

    if (isDevMode()) {
      it('should generate data-testid with directive name and element ID', async () => {
        const elementWithId = harness.debugElement.query(By.css('#element-with-id'))
          .nativeElement as HTMLElement;

        // Wait for afterNextRender
        await new Promise((resolve) => setTimeout(resolve, 0));
        harness.fixture.detectChanges();

        const testId = elementWithId.getAttribute('data-testid');
        expect(testId).toContain('TestDirective');
        expect(testId).toContain('element-with-id');
      });

      it('should generate data-testid with counter when no ID', async () => {
        const elements = harness.debugElement.queryAll(By.directive(TestDirective));
        const elementWithoutId = elements[2].nativeElement as HTMLElement;

        // Wait for afterNextRender
        await new Promise((resolve) => setTimeout(resolve, 0));
        harness.fixture.detectChanges();

        const testId = elementWithoutId.getAttribute('data-testid');
        expect(testId).toMatch(/TestDirective:\d+/);
      });
    }

    it('should expose directiveName', () => {
      const el = harness.debugElement.query(By.directive(TestDirective));
      const directive = el.injector.get(TestDirective);

      // Access protected property via unknown cast for testing
      expect((directive as unknown as { directiveName: string }).directiveName).toBe(
        'TestDirective',
      );
    });
  });

  describe('utility methods', () => {
    @Directive({
      selector: '[utilDirective]',
    })
    class UtilDirective extends Base<UtilDirective> {
      // Expose protected methods for testing
      testGetAttr(attr: string) {
        return this.getAttr(attr);
      }

      testHasAttr(attr: string) {
        return this.hasAttr(attr);
      }

      testHasTagName(tagName: string) {
        return this.hasTagName(tagName);
      }
    }

    @Component({
      selector: 'util-harness',
      imports: [UtilDirective],
      template: `
        <div utilDirective data-custom="custom-value" id="test-id"></div>
        <button utilDirective id="button-element"></button>
      `,
    })
    class UtilHarness {}

    let harness: RenderResult<UtilHarness>;

    beforeEach(async () => {
      harness = await render(UtilHarness);
    });

    it('should get attribute value', () => {
      const el = harness.debugElement.query(By.css('#test-id'));
      const directive = el.injector.get(UtilDirective);

      expect(directive.testGetAttr('data-custom')).toBe('custom-value');
      expect(directive.testGetAttr('id')).toBe('test-id');
    });

    it('should return null for non-existent attribute', () => {
      const el = harness.debugElement.query(By.css('#test-id'));
      const directive = el.injector.get(UtilDirective);

      expect(directive.testGetAttr('non-existent')).toBeNull();
    });

    it('should check if attribute exists', () => {
      const el = harness.debugElement.query(By.css('#test-id'));
      const directive = el.injector.get(UtilDirective);

      expect(directive.testHasAttr('data-custom')).toBe(true);
      expect(directive.testHasAttr('non-existent')).toBe(false);
    });

    it('should check tag name', () => {
      const divEl = harness.debugElement.query(By.css('#test-id'));
      const divDirective = divEl.injector.get(UtilDirective);

      expect(divDirective.testHasTagName('div')).toBe(true);
      expect(divDirective.testHasTagName('DIV')).toBe(true);
      expect(divDirective.testHasTagName('button')).toBe(false);

      const buttonEl = harness.debugElement.query(By.css('#button-element'));
      const buttonDirective = buttonEl.injector.get(UtilDirective);

      expect(buttonDirective.testHasTagName('button')).toBe(true);
    });
  });
});
