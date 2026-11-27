import { describe, expect, it } from 'vitest';
import { handlers } from './index';

describe('@tezgah/mocks', () => {
  it('exports default health check handler', () => {
    expect(handlers).toHaveLength(1);
  });
});
