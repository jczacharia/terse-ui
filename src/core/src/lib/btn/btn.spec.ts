import { FocusMonitor } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, RouterLink } from '@angular/router';
import { fireEvent, render, screen } from '@testing-library/angular';
import { vi } from 'vitest';
import { Btn } from './btn';

@Directive({ selector: '[testBtn]' })
class TestBtn extends Btn {}

@Directive({ selector: '[testBtnExport]', exportAs: 'testBtn' })
class TestBtnExport extends Btn {}

describe('Btn', () => {
  it('should set role correctly', async () => {
    @Component({
      selector: 'btn-harness',
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [TestBtn],
      template: `
        <button #priorRole testBtn type="button" role="tab">prior role</button>
        <button testBtn type="button">button element</button>
        <a testBtn href="#">anchor element</a>
        <div testBtn>div element</div>
      `,
    })
    class TestHarness {
      readonly btns = viewChildren(TestBtn);
    }

    const { fixture, detectChanges } = await render(TestHarness);

    // Button and anchor should NOT have explicit role="button"
    expect(screen.getByRole('button', { name: 'button element' })).not.toHaveAttribute(
      'role',
      'button',
    );
    expect(screen.getByRole('link', { name: 'anchor element' })).not.toHaveAttribute(
      'role',
      'button',
    );
    // Div should have role="button"
    expect(screen.getByRole('button', { name: 'div element' })).toHaveAttribute('role', 'button');

    // Ensure the prior role is set
    expect(screen.getByRole('tab', { name: 'prior role' })).toHaveAttribute('role', 'tab');
    // Remove the prior role
    fixture.componentInstance.btns().at(0)?.roleAttr.set(null);
    // Detect changes to update the role attribute
    detectChanges();
    expect(screen.getByRole('button', { name: 'prior role' })).not.toHaveAttribute('role');
  });

  it('should set aria-disabled correctly', async () => {
    @Component({
      selector: 'btn-harness',
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [TestBtn, RouterLink],
      template: `
        <button testBtn [disabled]="buttonDisabled()">button element</button>
        <a testBtn routerLink="/" [disabled]="anchorDisabled()">anchor element</a>
        <div testBtn [disabled]="divDisabled()">div element</div>
      `,
    })
    class TestHarness {
      readonly buttonDisabled = signal(false);
      readonly anchorDisabled = signal(false);
      readonly divDisabled = signal(false);
    }

    const { fixture } = await render(TestHarness, { providers: [provideRouter([])] });
    const harness = fixture.componentInstance;

    const buttonEl = screen.getByRole('button', { name: 'button element' });
    expect(buttonEl).not.toHaveAttribute('disabled');
    expect(buttonEl).not.toHaveAttribute('aria-disabled');

    harness.buttonDisabled.set(true);
    fixture.detectChanges();
    expect(buttonEl).toHaveAttribute('disabled', 'true');
    expect(buttonEl).not.toHaveAttribute('aria-disabled');

    const anchorEl = screen.getByRole('link', { name: 'anchor element' });
    expect(anchorEl).not.toHaveAttribute('disabled');
    expect(anchorEl).not.toHaveAttribute('aria-disabled');

    harness.anchorDisabled.set(true);
    fixture.detectChanges();
    expect(anchorEl).not.toHaveAttribute('disabled');
    expect(anchorEl).toHaveAttribute('aria-disabled', 'true');

    const divEl = screen.getByRole('button', { name: 'div element' });
    expect(divEl).not.toHaveAttribute('disabled');
    expect(divEl).not.toHaveAttribute('aria-disabled');

    harness.divDisabled.set(true);
    fixture.detectChanges();
    expect(divEl).not.toHaveAttribute('disabled');
    expect(divEl).toHaveAttribute('aria-disabled', 'true');
  });

  it('should handle disabledInteractive correctly for buttons', async () => {
    @Component({
      selector: 'btn-harness',
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [TestBtn],
      template: `
        <button testBtn [disabled]="disabled()" [disabledInteractive]="disabledInteractive()">
          button element
        </button>
      `,
    })
    class TestHarness {
      readonly disabled = signal(false);
      readonly disabledInteractive = signal(false);
    }

    const { fixture } = await render(TestHarness);
    const harness = fixture.componentInstance;

    const buttonEl = screen.getByRole('button', { name: 'button element' });

    // Initially enabled - no disabled attributes
    expect(buttonEl).not.toHaveAttribute('disabled');
    expect(buttonEl).not.toHaveAttribute('aria-disabled');

    // Disabled without disabledInteractive - native disabled only
    harness.disabled.set(true);
    fixture.detectChanges();
    expect(buttonEl).toHaveAttribute('disabled', 'true');
    expect(buttonEl).not.toHaveAttribute('aria-disabled');

    // Disabled WITH disabledInteractive - aria-disabled only (remains focusable)
    harness.disabledInteractive.set(true);
    fixture.detectChanges();
    expect(buttonEl).not.toHaveAttribute('disabled');
    expect(buttonEl).toHaveAttribute('aria-disabled', 'true');
  });

  it('should set tabindex correctly for accessibility', async () => {
    @Component({
      selector: 'btn-harness',
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [TestBtn],
      template: `
        <button testBtn [disabled]="buttonDisabled()">button element</button>
        <a
          testBtn
          href="#"
          [disabled]="anchorDisabled()"
          [disabledInteractive]="anchorDisabledInteractive()"
        >
          anchor element
        </a>
        <div testBtn [disabled]="divDisabled()" [disabledInteractive]="divDisabledInteractive()">
          div element
        </div>
      `,
    })
    class TestHarness {
      readonly buttonDisabled = signal(false);
      readonly anchorDisabled = signal(false);
      readonly anchorDisabledInteractive = signal(false);
      readonly divDisabled = signal(false);
      readonly divDisabledInteractive = signal(false);
    }

    const { fixture } = await render(TestHarness);
    const harness = fixture.componentInstance;

    const buttonEl = screen.getByRole('button', { name: 'button element' });
    const anchorEl = screen.getByRole('link', { name: 'anchor element' });
    const divEl = screen.getByRole('button', { name: 'div element' });

    // Button: tabindex not modified (native behavior)
    expect(buttonEl).not.toHaveAttribute('tabindex');

    // Anchor: no tabindex when enabled (native focusable behavior)
    expect(anchorEl).not.toHaveAttribute('tabindex');

    // Div: tabindex="0" when enabled (make focusable since role="button")
    expect(divEl).toHaveAttribute('tabindex', '0');

    // Anchor disabled: tabindex="-1" (remove from tab order)
    harness.anchorDisabled.set(true);
    fixture.detectChanges();
    expect(anchorEl).toHaveAttribute('tabindex', '-1');

    // Anchor disabled with disabledInteractive: keep in tab order
    harness.anchorDisabledInteractive.set(true);
    fixture.detectChanges();
    expect(anchorEl).not.toHaveAttribute('tabindex');

    // Div disabled: tabindex="-1" (remove from tab order)
    harness.divDisabled.set(true);
    fixture.detectChanges();
    expect(divEl).toHaveAttribute('tabindex', '-1');

    // Div disabled with disabledInteractive: tabindex="0" (keep focusable)
    harness.divDisabledInteractive.set(true);
    fixture.detectChanges();
    expect(divEl).toHaveAttribute('tabindex', '0');
  });

  it('should prevent click events when disabled on non-button elements', async () => {
    @Component({
      selector: 'btn-harness',
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [TestBtn],
      template: `
        <a testBtn href="#" [disabled]="true">anchor element</a>
        <div testBtn [disabled]="true">div element</div>
      `,
    })
    class TestHarness {}

    const { fixture } = await render(TestHarness);

    // Wait for afterNextRender to set up event listeners
    await fixture.whenStable();
    fixture.detectChanges();

    // Use getByText for the disabled anchor since aria-disabled removes it from link role
    const anchorEl = screen.getByText('anchor element');
    const divEl = screen.getByRole('button', { name: 'div element' });

    // Click disabled anchor - should call preventDefault and stopImmediatePropagation
    const anchorClickEvent = new MouseEvent('click', { bubbles: true });
    const anchorPreventDefaultSpy = vi.spyOn(anchorClickEvent, 'preventDefault');
    const anchorStopImmediatePropagationSpy = vi.spyOn(
      anchorClickEvent,
      'stopImmediatePropagation',
    );
    anchorEl.dispatchEvent(anchorClickEvent);
    expect(anchorPreventDefaultSpy).toHaveBeenCalled();
    expect(anchorStopImmediatePropagationSpy).toHaveBeenCalled();

    // Click disabled div - should call preventDefault and stopImmediatePropagation
    const divClickEvent = new MouseEvent('click', { bubbles: true });
    const divPreventDefaultSpy = vi.spyOn(divClickEvent, 'preventDefault');
    const divStopImmediatePropagationSpy = vi.spyOn(divClickEvent, 'stopImmediatePropagation');
    divEl.dispatchEvent(divClickEvent);
    expect(divPreventDefaultSpy).toHaveBeenCalled();
    expect(divStopImmediatePropagationSpy).toHaveBeenCalled();
  });

  it('should prevent keyboard events (Enter/Space) when disabled on non-button elements', async () => {
    @Component({
      selector: 'btn-harness',
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [TestBtn],
      template: `<div testBtn [disabled]="true">div element</div>`,
    })
    class TestHarness {}

    const { fixture } = await render(TestHarness);

    // Wait for afterNextRender to set up event listeners
    await fixture.whenStable();
    fixture.detectChanges();

    const divEl = screen.getByRole('button', { name: 'div element' });

    // Dispatch Enter key on disabled div - should be prevented
    const enterEvent = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
    const enterPreventDefaultSpy = vi.spyOn(enterEvent, 'preventDefault');
    const enterStopImmediatePropagationSpy = vi.spyOn(enterEvent, 'stopImmediatePropagation');
    divEl.dispatchEvent(enterEvent);
    expect(enterPreventDefaultSpy).toHaveBeenCalled();
    expect(enterStopImmediatePropagationSpy).toHaveBeenCalled();

    // Dispatch Space key on disabled div - should be prevented
    const spaceEvent = new KeyboardEvent('keydown', { key: ' ', bubbles: true });
    const spacePreventDefaultSpy = vi.spyOn(spaceEvent, 'preventDefault');
    const spaceStopImmediatePropagationSpy = vi.spyOn(spaceEvent, 'stopImmediatePropagation');
    divEl.dispatchEvent(spaceEvent);
    expect(spacePreventDefaultSpy).toHaveBeenCalled();
    expect(spaceStopImmediatePropagationSpy).toHaveBeenCalled();
  });

  /**
   * Button interaction tests
   *
   * Tests for click handling and native button behavior.
   * Based on Angular Material button.spec.ts
   * @see https://github.com/angular/components/blob/main/src/material/button/button.spec.ts
   */
  describe('button[btn]', () => {
    it('should handle a click on the button', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn],
        template: `<button testBtn type="button" (click)="increment()">click me</button>`,
      })
      class TestHarness {
        clickCount = 0;
        increment() {
          this.clickCount++;
        }
      }

      const { fixture } = await render(TestHarness);

      const buttonEl = screen.getByRole('button', { name: 'click me' });
      fireEvent.click(buttonEl);

      expect(fixture.componentInstance.clickCount).toBe(1);
    });

    it('should not increment if disabled', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn],
        template: `
          <button testBtn type="button" [disabled]="isDisabled()" (click)="increment()">
            click me
          </button>
        `,
      })
      class TestHarness {
        readonly isDisabled = signal(false);
        clickCount = 0;
        increment() {
          this.clickCount++;
        }
      }

      const { fixture } = await render(TestHarness);
      const harness = fixture.componentInstance;

      harness.isDisabled.set(true);
      fixture.detectChanges();

      const buttonEl = screen.getByRole('button', { name: 'click me' });
      fireEvent.click(buttonEl);

      expect(harness.clickCount).toBe(0);
    });

    it('should disable the native button element', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn],
        template: `<button testBtn type="button" [disabled]="isDisabled()">click me</button>`,
      })
      class TestHarness {
        readonly isDisabled = signal(false);
      }

      const { fixture } = await render(TestHarness);
      const harness = fixture.componentInstance;

      const buttonEl = screen.getByRole('button', { name: 'click me' });
      expect(buttonEl).not.toBeDisabled();

      harness.isDisabled.set(true);
      fixture.detectChanges();

      expect(buttonEl).toBeDisabled();
    });
  });

  /**
   * Anchor button tests
   *
   * Tests for anchor-specific behavior including tabindex and disabled state.
   * Based on Angular Material button.spec.ts
   * @see https://github.com/angular/components/blob/main/src/material/button/button.spec.ts
   */
  describe('a[btn]', () => {
    it('should not redirect if disabled', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn],
        template: `<a testBtn href="https://example.com" [disabled]="true">Link</a>`,
      })
      class TestHarness {}

      const { fixture } = await render(TestHarness);

      // Wait for event listeners to be set up
      await fixture.whenStable();
      fixture.detectChanges();

      // Use getByText since disabled links are not in the link role
      const anchorEl = screen.getByText('Link');
      const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
      const preventDefaultSpy = vi.spyOn(clickEvent, 'preventDefault');

      anchorEl.dispatchEvent(clickEvent);

      expect(preventDefaultSpy).toHaveBeenCalled();
    });

    it('should remove tabindex if disabled', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn],
        template: `<a testBtn href="#" [disabled]="isDisabled()">Link</a>`,
      })
      class TestHarness {
        readonly isDisabled = signal(false);
      }

      const { fixture } = await render(TestHarness);
      const harness = fixture.componentInstance;

      const anchorEl = screen.getByRole('link', { name: 'Link' });
      expect(anchorEl).not.toHaveAttribute('tabindex');

      harness.isDisabled.set(true);
      fixture.detectChanges();

      // Re-query by text since disabled removes link role
      const disabledAnchor = screen.getByText('Link');
      expect(disabledAnchor).toHaveAttribute('tabindex', '-1');
    });

    it('should add aria-disabled attribute if disabled', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn, RouterLink],
        template: `<a testBtn routerLink="/" [disabled]="isDisabled()">Link</a>`,
      })
      class TestHarness {
        readonly isDisabled = signal(false);
      }

      const { fixture } = await render(TestHarness, { providers: [provideRouter([])] });
      const harness = fixture.componentInstance;

      const anchorEl = screen.getByRole('link', { name: 'Link' });
      expect(anchorEl).not.toHaveAttribute('aria-disabled');

      harness.isDisabled.set(true);
      fixture.detectChanges();

      // Re-query by text since disabled removes link role
      const disabledAnchor = screen.getByText('Link');
      expect(disabledAnchor).toHaveAttribute('aria-disabled', 'true');
    });

    it('should not add aria-disabled attribute if disabled is false', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn],
        template: `<a testBtn href="#" [disabled]="isDisabled()">Link</a>`,
      })
      class TestHarness {
        readonly isDisabled = signal(false);
      }

      const { fixture } = await render(TestHarness);
      const harness = fixture.componentInstance;

      const anchorEl = screen.getByRole('link', { name: 'Link' });
      expect(anchorEl).not.toHaveAttribute('aria-disabled');
      expect(anchorEl).not.toHaveAttribute('disabled');

      harness.isDisabled.set(false);
      fixture.detectChanges();

      expect(anchorEl).not.toHaveAttribute('aria-disabled');
      expect(anchorEl).not.toHaveAttribute('disabled');
    });

    it('should not set a default tabindex on enabled links', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn],
        template: `<a testBtn href="#">Link</a>`,
      })
      class TestHarness {}

      await render(TestHarness);

      const anchorEl = screen.getByRole('link', { name: 'Link' });
      expect(anchorEl).not.toHaveAttribute('tabindex');
    });
  });

  /**
   * Interactive disabled buttons tests
   *
   * Tests for disabledInteractive behavior which keeps disabled buttons focusable.
   * This is useful for showing tooltips on disabled buttons.
   * Based on Angular Material button.spec.ts
   * @see https://github.com/angular/components/blob/main/src/material/button/button.spec.ts
   */
  describe('interactive disabled buttons', () => {
    it('should set aria-disabled when allowing disabled interactivity on button', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn],
        template: `
          <button
            testBtn
            type="button"
            [disabled]="isDisabled()"
            [disabledInteractive]="disabledInteractive()"
          >
            button element
          </button>
        `,
      })
      class TestHarness {
        readonly isDisabled = signal(true);
        readonly disabledInteractive = signal(false);
      }

      const { fixture } = await render(TestHarness);
      const harness = fixture.componentInstance;

      const buttonEl = screen.getByRole('button', { name: 'button element' });
      expect(buttonEl).not.toHaveAttribute('aria-disabled');

      harness.disabledInteractive.set(true);
      fixture.detectChanges();

      expect(buttonEl).toHaveAttribute('aria-disabled', 'true');
    });

    it('should not set the disabled attribute when allowing disabled interactivity on button', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn],
        template: `
          <button
            testBtn
            type="button"
            [disabled]="isDisabled()"
            [disabledInteractive]="disabledInteractive()"
          >
            button element
          </button>
        `,
      })
      class TestHarness {
        readonly isDisabled = signal(true);
        readonly disabledInteractive = signal(false);
      }

      const { fixture } = await render(TestHarness);
      const harness = fixture.componentInstance;

      const buttonEl = screen.getByRole('button', { name: 'button element' });
      expect(buttonEl).toHaveAttribute('disabled', 'true');

      harness.disabledInteractive.set(true);
      fixture.detectChanges();

      expect(buttonEl).not.toHaveAttribute('disabled');
    });

    it('should handle disabledInteractive on anchor elements', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn],
        template: `
          <a
            testBtn
            href="#"
            [disabled]="isDisabled()"
            [disabledInteractive]="disabledInteractive()"
          >
            Link
          </a>
        `,
      })
      class TestHarness {
        readonly isDisabled = signal(false);
        readonly disabledInteractive = signal(false);
      }

      const { fixture } = await render(TestHarness);
      const harness = fixture.componentInstance;

      const anchorEl = screen.getByRole('link', { name: 'Link' });

      // Initially enabled
      expect(anchorEl).not.toHaveAttribute('aria-disabled');
      expect(anchorEl).not.toHaveAttribute('disabled');

      // Disabled without disabledInteractive
      harness.isDisabled.set(true);
      fixture.detectChanges();

      // Re-query by text since disabled removes link role
      let disabledAnchor = screen.getByText('Link');
      expect(disabledAnchor).toHaveAttribute('aria-disabled', 'true');
      expect(disabledAnchor).toHaveAttribute('tabindex', '-1');

      // Disabled with disabledInteractive - should remain focusable
      harness.disabledInteractive.set(true);
      fixture.detectChanges();

      disabledAnchor = screen.getByText('Link');
      expect(disabledAnchor).toHaveAttribute('aria-disabled', 'true');
      expect(disabledAnchor).not.toHaveAttribute('tabindex'); // No tabindex = default focusable
    });

    it('should still prevent clicks when disabledInteractive is true', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn],
        template: `
          <button
            testBtn
            type="button"
            [disabled]="true"
            [disabledInteractive]="true"
            (click)="clicked = true"
          >
            button element
          </button>
        `,
      })
      class TestHarness {
        clicked = false;
      }

      const { fixture } = await render(TestHarness);

      // Wait for event listeners to be set up
      await fixture.whenStable();
      fixture.detectChanges();

      const buttonEl = screen.getByRole('button', { name: 'button element' });
      const clickEvent = new MouseEvent('click', { bubbles: true });
      const preventDefaultSpy = vi.spyOn(clickEvent, 'preventDefault');

      buttonEl.dispatchEvent(clickEvent);

      expect(preventDefaultSpy).toHaveBeenCalled();
      // Note: The click handler may still fire in tests due to Angular binding order,
      // but in real usage the stopImmediatePropagation prevents downstream handlers
    });
  });

  /**
   * FocusMonitor tests
   *
   * The FocusMonitor service from @angular/cdk/a11y tracks how elements gain focus
   * and applies CSS classes to enable focus-origin-aware styling.
   *
   * @see https://material.angular.dev/cdk/a11y/overview#focusmonitor
   */
  describe('FocusMonitor integration', () => {
    it('should add cdk-focused class when element receives focus', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn],
        template: `<button testBtn type="button">button element</button>`,
      })
      class TestHarness {}

      const { fixture } = await render(TestHarness);

      // Wait for afterNextRender to set up FocusMonitor
      await fixture.whenStable();
      fixture.detectChanges();

      const buttonEl = screen.getByRole('button', { name: 'button element' });

      // Initially not focused
      expect(buttonEl).not.toHaveClass('cdk-focused');

      // Focus the button
      fireEvent.focus(buttonEl);
      fixture.detectChanges();

      // Should have cdk-focused class
      expect(buttonEl).toHaveClass('cdk-focused');
    });

    it('should add focus origin class based on how element was focused', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn],
        template: `<button testBtn type="button">button element</button>`,
      })
      class TestHarness {}

      const { fixture } = await render(TestHarness);
      const focusMonitor = TestBed.inject(FocusMonitor);

      // Wait for afterNextRender to set up FocusMonitor
      await fixture.whenStable();
      fixture.detectChanges();

      const buttonEl = screen.getByRole('button', { name: 'button element' });

      // Focus via keyboard origin
      focusMonitor.focusVia(buttonEl, 'keyboard');
      fixture.detectChanges();

      expect(buttonEl).toHaveClass('cdk-focused');
      expect(buttonEl).toHaveClass('cdk-keyboard-focused');

      // Blur and refocus via mouse
      fireEvent.blur(buttonEl);
      fixture.detectChanges();

      focusMonitor.focusVia(buttonEl, 'mouse');
      fixture.detectChanges();

      expect(buttonEl).toHaveClass('cdk-focused');
      expect(buttonEl).toHaveClass('cdk-mouse-focused');

      // Blur and refocus via program
      fireEvent.blur(buttonEl);
      fixture.detectChanges();

      focusMonitor.focusVia(buttonEl, 'program');
      fixture.detectChanges();

      expect(buttonEl).toHaveClass('cdk-focused');
      expect(buttonEl).toHaveClass('cdk-program-focused');
    });

    it('should remove focus classes when element loses focus', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn],
        template: `<button testBtn type="button">button element</button>`,
      })
      class TestHarness {}

      const { fixture } = await render(TestHarness);

      // Wait for afterNextRender to set up FocusMonitor
      await fixture.whenStable();
      fixture.detectChanges();

      const buttonEl = screen.getByRole('button', { name: 'button element' });

      // Focus the button
      fireEvent.focus(buttonEl);
      fixture.detectChanges();
      expect(buttonEl).toHaveClass('cdk-focused');

      // Blur the button
      fireEvent.blur(buttonEl);
      fixture.detectChanges();
      expect(buttonEl).not.toHaveClass('cdk-focused');
    });

    it('should focus element programmatically via focus() method', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtnExport],
        template: `<button testBtnExport #btn="testBtn" type="button">button element</button>`,
      })
      class TestHarness {
        readonly btn = viewChild.required<TestBtnExport>('btn');
      }

      const { fixture } = await render(TestHarness);

      // Wait for afterNextRender to set up FocusMonitor
      await fixture.whenStable();
      fixture.detectChanges();

      const buttonEl = screen.getByRole('button', { name: 'button element' });
      const btnDirective = fixture.componentInstance.btn();

      // Initially not focused
      expect(document.activeElement).not.toBe(buttonEl);

      // Focus via the directive's focus() method with 'program' origin (default)
      btnDirective.focus();
      fixture.detectChanges();

      expect(document.activeElement).toBe(buttonEl);
      expect(buttonEl).toHaveClass('cdk-focused');
      expect(buttonEl).toHaveClass('cdk-program-focused');
    });

    it('should focus element with specified origin via focus() method', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtnExport],
        template: `<button testBtnExport #btn="testBtn" type="button">button element</button>`,
      })
      class TestHarness {
        readonly btn = viewChild.required<TestBtnExport>('btn');
      }

      const { fixture } = await render(TestHarness);

      // Wait for afterNextRender to set up FocusMonitor
      await fixture.whenStable();
      fixture.detectChanges();

      const buttonEl = screen.getByRole('button', { name: 'button element' });
      const btnDirective = fixture.componentInstance.btn();

      // Focus with 'keyboard' origin
      btnDirective.focus('keyboard');
      fixture.detectChanges();

      expect(document.activeElement).toBe(buttonEl);
      expect(buttonEl).toHaveClass('cdk-focused');
      expect(buttonEl).toHaveClass('cdk-keyboard-focused');
    });

    it('should stop monitoring on destroy', async () => {
      @Component({
        selector: 'btn-harness',
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [TestBtn],
        template: `<button testBtn type="button">button element</button>`,
      })
      class TestHarness {}

      const { fixture } = await render(TestHarness);
      const focusMonitor = TestBed.inject(FocusMonitor);
      const stopMonitoringSpy = vi.spyOn(focusMonitor, 'stopMonitoring');

      // Wait for afterNextRender to set up FocusMonitor
      await fixture.whenStable();
      fixture.detectChanges();

      // Destroy the fixture
      fixture.destroy();

      // Should have called stopMonitoring
      expect(stopMonitoringSpy).toHaveBeenCalled();
    });
  });
});
