import { Component, Directive } from '@angular/core';
import { By } from '@angular/platform-browser';
import { render, RenderResult } from '@testing-library/angular';
import { Base } from './base';

describe('Base', () => {
  describe('utility methods', () => {
    @Directive({
      selector: '[utilDirective]',
    })
    class UtilDirective extends Base {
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
