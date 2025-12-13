import { getLineageFromType } from './lineage';

describe('getLineageFromType', () => {
  it('should return the lineage of a type', () => {
    class A {}
    class B extends A {}
    class C extends B {}
    class D extends C {}
    const lineage = getLineageFromType(D);
    expect(lineage).toEqual([A, B, C, D]);
  });
});
