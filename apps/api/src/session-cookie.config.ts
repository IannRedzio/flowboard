import type { Environment } from './env';

export interface SessionCookieConfig {
  name: '__Host-flowboard-session' | 'flowboard-session';
  httpOnly: true;
  secure: boolean;
  sameSite: 'lax';
  path: '/';
}

export function getSessionCookieConfig(
  nodeEnvironment: Environment['NODE_ENV'],
): SessionCookieConfig {
  const isProduction = nodeEnvironment === 'production';

  return {
    name: isProduction ? '__Host-flowboard-session' : 'flowboard-session',
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
  };
}
