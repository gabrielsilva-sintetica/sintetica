import { afterEach } from 'vitest';
import { cleanup, configure } from '@testing-library/react';
import { invalidarConexoes } from '../../features/conexoes/cache-de-conexoes';
import { resetMockFlag } from '../../lib/mock-flag';
import { resetStreamHubs } from '../../lib/stream-hub';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// findBy/waitFor esperam até 5 s: com a suíte em paralelo, telas grandes (Conexões) passam de 1 s e o teste oscilava.
configure({ asyncUtilTimeout: 5000 });

afterEach(() => {
  cleanup();
  resetStreamHubs();
  resetMockFlag();
  invalidarConexoes();
});
