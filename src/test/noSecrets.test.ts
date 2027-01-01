import { describe, expect, it } from 'vitest';

// The guard of the rule "a test never reaches the real database".
// vitest.config.ts sets `envDir` to a folder with no .env file. If a key gets into a test run, this test fails.
// The test shows the names of the variables only, never a value.
describe('the environment of a test run', () => {
  it('has no VITE_ variable, so no Supabase URL, no Supabase key and no storage key', () => {
    const names = Object.keys(import.meta.env).filter((name) => name.startsWith('VITE_'));

    expect(names).toEqual([]);
  });

  it('refuses a fetch call that no mock catches', async () => {
    await expect(fetch('https://example.invalid/')).rejects.toThrow('A test called fetch');
  });
});
