import { config } from 'dotenv';
import { resolve } from 'node:path';
import { z } from 'zod';

const DEFAULT_PORT = 3001;

const httpUrlSchema = z
  .string()
  .min(1)
  .url()
  .refine((value) => ['http:', 'https:'].includes(new URL(value).protocol));

const environmentSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(DEFAULT_PORT),
    DATABASE_URL: z
      .string()
      .min(1)
      .url()
      .refine(
        (value) => value.startsWith('postgresql://'),
        'DATABASE_URL debe ser una URL de PostgreSQL válida.',
      ),
    WEB_ORIGIN: httpUrlSchema,
  })
  .superRefine((environment, context) => {
    if (
      environment.NODE_ENV === 'production' &&
      new URL(environment.WEB_ORIGIN).protocol !== 'https:'
    ) {
      context.addIssue({
        code: 'custom',
        path: ['WEB_ORIGIN'],
        message: 'WEB_ORIGIN debe utilizar HTTPS en production.',
      });
    }
  });

export type Environment = z.infer<typeof environmentSchema>;

export function parseEnvironment(environment: NodeJS.ProcessEnv): Environment {
  const result = environmentSchema.safeParse(environment);

  if (!result.success) {
    const messages = new Set(
      result.error.issues.map((issue) => {
        const variableName = issue.path.join('.');

        if (variableName === 'DATABASE_URL') {
          return environment.DATABASE_URL === undefined ||
            environment.DATABASE_URL === ''
            ? 'DATABASE_URL es obligatoria.'
            : 'DATABASE_URL debe ser una URL de PostgreSQL válida.';
        }

        if (variableName === 'PORT') {
          return 'PORT debe ser un número entero entre 1 y 65535.';
        }

        if (variableName === 'WEB_ORIGIN') {
          if (
            environment.WEB_ORIGIN === undefined ||
            environment.WEB_ORIGIN === ''
          ) {
            return 'WEB_ORIGIN es obligatoria.';
          }

          return environment.NODE_ENV === 'production' &&
            environment.WEB_ORIGIN.startsWith('http:')
            ? 'WEB_ORIGIN debe utilizar HTTPS en production.'
            : 'WEB_ORIGIN debe ser una URL HTTP o HTTPS válida.';
        }

        return 'NODE_ENV debe ser development, test o production.';
      }),
    );

    throw new Error(
      `Configuración de entorno inválida:\n- ${[...messages].join('\n- ')}`,
    );
  }

  return result.data;
}

function loadEnvironment(): Environment {
  config({ path: resolve(__dirname, '../.env'), quiet: true });

  return parseEnvironment(process.env);
}

export const env = loadEnvironment();
