import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Testing Library removes the rendered components by itself only when `afterEach` is a global.
// The tests import `afterEach` from vitest, so this file calls `cleanup`.
afterEach(() => {
  cleanup();
});

// A test must not reach the network. A request that no mock catches stops the test here.
const blockedFetch: typeof fetch = (input) =>
  Promise.reject(new Error(`A test called fetch (${String(input)}). Mock the module that makes the request.`));
globalThis.fetch = blockedFetch;
