import type { PipeTransform } from '@angular/core';
import { Pipe } from '@angular/core';
import type { ClassValue } from 'clsx';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

@Pipe({ name: 'cn' })
export class CnPipe implements PipeTransform {
  transform(value: ClassValue[]): string {
    return twMerge(clsx(value));
  }
}
