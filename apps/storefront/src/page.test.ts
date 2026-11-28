import { describe, expect, it } from 'vitest';
import HomePage from '../app/page';

describe('@tezgah/storefront', () => {
  it('defines HomePage component', () => {
    expect(typeof HomePage).toBe('function');
  });
});
