import '@testing-library/jest-dom/vitest';

import {
  beforeEach,
  afterEach,
} from 'vitest';

import { cleanup } from '@testing-library/react';

beforeEach(() => {
  if (typeof window !== 'undefined') {
    window.localStorage.clear();
  }
});

afterEach(() => {
  if (typeof document !== 'undefined') {
    cleanup();
  }
});