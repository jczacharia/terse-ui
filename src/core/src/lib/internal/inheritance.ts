import { Type } from '@angular/core';

export function getFilteredInheritanceChainLineage<T>(
  childType: Type<T>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ...types: Type<any>[]
): Type<T>[] {
  const chain: Type<T>[] = [];
  let current: Type<T> | null = childType;

  while (current && current !== Function.prototype) {
    chain.unshift(current); // Add to front for base-first order
    current = Object.getPrototypeOf(current);
  }

  // Only include types from the chain that are present in the passed-in types
  return chain.filter((t) => types.includes(t));
}
