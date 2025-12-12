import { Type } from '@angular/core';

/**
 * class A {}
 * class B extends A {}
 * class C extends B {}
 * class D extends C {}
 * const lineage = getLineageFromType(D);
 * console.log(lineage); // prints [A,B,C,D]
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
