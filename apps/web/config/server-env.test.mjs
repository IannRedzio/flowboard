import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { parseServerEnvironment } from './server-env.ts';

describe('configuración server-side de la web', () => {
  it('exige API_INTERNAL_URL', () => {
    assert.throws(
      () => parseServerEnvironment({}),
      /API_INTERNAL_URL es obligatoria para el runtime server-side de la web/,
    );
  });

  it('rechaza una API_INTERNAL_URL inválida', () => {
    assert.throws(
      () => parseServerEnvironment({ API_INTERNAL_URL: 'file:///tmp/api' }),
      /API_INTERNAL_URL debe ser una URL HTTP o HTTPS válida/,
    );
  });

  it('no incorpora WEB_ORIGIN al runtime server-side de la web', () => {
    const environment = parseServerEnvironment({
      API_INTERNAL_URL: 'http://localhost:3001',
      WEB_ORIGIN: 'http://localhost:3000',
    });

    assert.deepEqual(environment, {
      API_INTERNAL_URL: 'http://localhost:3001',
    });
  });
});
