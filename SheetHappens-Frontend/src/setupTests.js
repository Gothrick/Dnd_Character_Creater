// Loaded once before every test file (see vite.config.js -> test.setupFiles).
// Adds the jest-dom matchers (toBeInTheDocument, toHaveAttribute, ...) to
// Vitest's `expect`, and clears localStorage between tests so token state
// from one test can't leak into the next.
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';

afterEach(() => {
  localStorage.clear();
});
