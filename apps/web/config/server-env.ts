import { z } from 'zod';

const serverEnvironmentSchema = z.object({
  API_INTERNAL_URL: z
    .string()
    .min(1)
    .url()
    .refine((value) => ['http:', 'https:'].includes(new URL(value).protocol)),
});

export type ServerEnvironment = z.infer<typeof serverEnvironmentSchema>;

export function parseServerEnvironment(
  environment: NodeJS.ProcessEnv,
): ServerEnvironment {
  const result = serverEnvironmentSchema.safeParse(environment);

  if (!result.success) {
    const message =
      environment.API_INTERNAL_URL === undefined ||
      environment.API_INTERNAL_URL === ''
        ? 'API_INTERNAL_URL es obligatoria para el runtime server-side de la web.'
        : 'API_INTERNAL_URL debe ser una URL HTTP o HTTPS válida.';

    throw new Error(`Configuración de entorno inválida:\n- ${message}`);
  }

  return result.data;
}

export function getServerEnvironment(): ServerEnvironment {
  return parseServerEnvironment(process.env);
}
