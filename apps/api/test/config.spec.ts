import { parseEnvironment } from '../src/env';
import { getSessionCookieConfig } from '../src/session-cookie.config';

const validEnvironment: NodeJS.ProcessEnv = {
  NODE_ENV: 'development',
  PORT: '3001',
  DATABASE_URL:
    'postgresql://flowboard_local_user:flowboard_local_password@localhost:5432/flowboard_test',
  WEB_ORIGIN: 'http://localhost:3000',
};

describe('configuración de la API', () => {
  it('exige WEB_ORIGIN', () => {
    const environment = { ...validEnvironment };
    delete environment.WEB_ORIGIN;

    expect(() => parseEnvironment(environment)).toThrow(
      'WEB_ORIGIN es obligatoria.',
    );
  });

  it('rechaza un WEB_ORIGIN inválido', () => {
    expect(() =>
      parseEnvironment({
        ...validEnvironment,
        WEB_ORIGIN: 'ftp://example.com',
      }),
    ).toThrow('WEB_ORIGIN debe ser una URL HTTP o HTTPS válida.');
  });

  it('exige HTTPS para WEB_ORIGIN en production', () => {
    expect(() =>
      parseEnvironment({
        ...validEnvironment,
        NODE_ENV: 'production',
        WEB_ORIGIN: 'http://flowboard.example.com',
      }),
    ).toThrow('WEB_ORIGIN debe utilizar HTTPS en production.');
  });

  it('no incorpora API_INTERNAL_URL al runtime de NestJS', () => {
    const environment = parseEnvironment({
      ...validEnvironment,
      API_INTERNAL_URL: 'http://localhost:3001',
    });

    expect(environment).not.toHaveProperty('API_INTERNAL_URL');
  });

  it.each(['development', 'test'] as const)(
    'utiliza una cookie local sin Secure en %s',
    (nodeEnvironment) => {
      expect(getSessionCookieConfig(nodeEnvironment)).toEqual({
        name: 'flowboard-session',
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: '/',
      });
    },
  );

  it('utiliza una cookie __Host segura en production', () => {
    expect(getSessionCookieConfig('production')).toEqual({
      name: '__Host-flowboard-session',
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
    });
  });
});
