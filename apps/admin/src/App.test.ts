import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('@tezgah/admin', () => {
  it('defines App component', () => {
    expect(typeof App).toBe('function');
  });
});
