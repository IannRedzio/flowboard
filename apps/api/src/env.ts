import { config } from 'dotenv';
import { resolve } from 'node:path';
import { z } from 'zod';

const DEFAULT_PORT = 3001;

const environmentSchema = z.object({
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
});

export type Environment = z.infer<typeof environmentSchema>;

function loadEnvironment(): Environment {
  config({ path: resolve(__dirname, '../.env'), quiet: true });

  const result = environmentSchema.safeParse(process.env);

  if (!result.success) {
    const messages = new Set(
      result.error.issues.map((issue) => {
        const variableName = issue.path.join('.');

        if (variableName === 'DATABASE_URL') {
          return process.env.DATABASE_URL === undefined ||
            process.env.DATABASE_URL === ''
            ? 'DATABASE_URL es obligatoria.'
            : 'DATABASE_URL debe ser una URL de PostgreSQL válida.';
        }

        if (variableName === 'PORT') {
          return 'PORT debe ser un número entero entre 1 y 65535.';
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

export const env = loadEnvironment();
