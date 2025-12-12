import type { ApplicationConfig } from '@angular/core';
import {
  ErrorHandler,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideClientHydration, withIncrementalHydration } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { Btn, provideBaseCfg } from '@terse-ui/core';
import { AppErrorHandler } from './app-error-handler';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    { provide: ErrorHandler, useClass: AppErrorHandler },
    provideBrowserGlobalErrorListeners(),
    provideClientHydration(withIncrementalHydration()),
    provideBaseCfg(Btn, () => ({
      styles: {
        base: 'p-4',
      },
    })),
    provideRouter([
      {
        path: 'btn',
        loadComponent: () => import('./btn/btn-page'),
      },
      {
        path: 'playground',
        loadComponent: () => import('./playground/playground-page'),
      },
      { path: '', redirectTo: 'btn', pathMatch: 'full' },
    ]),
  ],
};
