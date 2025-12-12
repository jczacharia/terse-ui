// import {
//   booleanAttribute,
//   ChangeDetectionStrategy,
//   Component,
//   Directive,
//   input,
// } from '@angular/core';
// import { TestBed } from '@angular/core/testing';
// import { provideRouter } from '@angular/router';
// import { useBtn } from './use-btn';

// describe('useBtn', () => {
//   describe('role', () => {
//     @Directive({ selector: '[testBtn]' })
//     class TestBtn {
//       readonly disabled = input(false, { transform: booleanAttribute });
//       readonly disabledInteractive = input(false, { transform: booleanAttribute });
//       constructor() {
//         useBtn(this);
//       }
//     }

//     @Component({
//       selector: 'test-btn',
//       changeDetection: ChangeDetectionStrategy.OnPush,
//       imports: [TestBtn],
//       template: `
//         <div testBtn>div</div>
//         <button testBtn type="button">button</button>
//         <a testBtn no-anchor>a</a>
//         <a testBtn href="/test">href</a>
//         <a testBtn fragment="test" routerLink>link</a>
//       `,
//     })
//     class BtnHarness {}

//     it('should set role correctly', async () => {
//       await TestBed.configureTestingModule({
//         imports: [BtnHarness],
//         providers: [provideRouter([])],
//       }).compileComponents();

//       const host = TestBed.createComponent(BtnHarness);
//       host.detectChanges();
//       await host.whenStable();

//       const hostEl: HTMLElement = host.nativeElement;
//       expect(hostEl.querySelector('div')!.getAttribute('role')).toBe('button');
//       expect(hostEl.querySelector('button')!.getAttribute('role')).not.toBe('button');
//       expect(hostEl.querySelector('a[no-anchor]')!.getAttribute('role')).toBe('button');
//       expect(hostEl.querySelector('a[routerLink]')!.getAttribute('role')).not.toBe('button');
//       expect(hostEl.querySelector('a[href]')!.getAttribute('role')).not.toBe('button');
//     });

//     it('should render content', async () => {
//       await TestBed.configureTestingModule({
//         imports: [BtnHarness],
//         providers: [provideRouter([])],
//       }).compileComponents();

//       const host = TestBed.createComponent(BtnHarness);
//       host.detectChanges();
//       await host.whenStable();

//       const hostEl: HTMLElement = host.nativeElement;
//       expect(hostEl.querySelector('div')!.textContent).toBe('div');
//       expect(hostEl.querySelector('button')!.textContent).toBe('button');
//       expect(hostEl.querySelector('a[no-anchor]')!.textContent).toBe('a');
//       expect(hostEl.querySelector('a[href]')!.textContent).toBe('href');
//       expect(hostEl.querySelector('a[routerLink]')!.textContent).toBe('link');
//     });
//   });
// });
