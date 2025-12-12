import type { InputSignal, InputSignalWithTransform } from '@angular/core';

export type AnyInput<T> = InputSignal<T> | InputSignalWithTransform<T, unknown>;
