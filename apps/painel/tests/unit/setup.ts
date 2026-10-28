import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { resetMockFlag } from '../../lib/mock-flag';
import { resetStreamHubs } from '../../lib/stream-hub';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  cleanup();
  resetStreamHubs();
  resetMockFlag();
});
