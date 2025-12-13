import { Type } from '@angular/core';

/**
 * This function returns the lineage of a type in the order of inheritance
 * from the most base to the most derived (self).
 *
 * @example
 * ```typescript
 * class A {}
 * class B extends A {}
 * class C extends B {}
 * class D extends C {}
 * const lineage = getLineageFromType(D);
 * console.log(lineage); // prints [A,B,C,D]
 * ```
 */
export function getLineageFromType<T>(type: Type<T>): Type<T>[] {
  const lineage: Type<T>[] = [];
  let current: Type<T> | null = type;

  while (current !== null && current !== Function.prototype && current.name !== '') {
    lineage.unshift(current);
    current = Object.getPrototypeOf(current);
  }

  return lineage;
}
