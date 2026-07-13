import { Prisma } from '@prisma/client';

import {
  AuthenticationRepository,
  EmailAlreadyRegisteredError,
  PersistedSession,
  PersistedUser,
} from '../src/authentication/authentication.repository';
import { PrismaService } from '../src/database/prisma.service';

const createdAt = new Date('2026-07-13T10:00:00.000Z');
const updatedAt = new Date('2026-07-13T10:00:01.000Z');
const expiresAt = new Date('2026-07-20T10:00:00.000Z');

const user: PersistedUser = {
  id: '7909bfa5-c624-4dd2-a910-7e3f177a0438',
  email: 'user@example.com',
  createdAt,
  updatedAt,
};

const session: PersistedSession = {
  id: '9782f8f6-e189-4c24-a0bc-d31d2cf734a0',
  userId: user.id,
  createdAt,
  expiresAt,
  user: {
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
  },
};

interface PrismaMock {
  user: {
    create: jest.Mock;
    findUnique: jest.Mock;
  };
  session: {
    create: jest.Mock;
    findUnique: jest.Mock;
    findFirst: jest.Mock;
    deleteMany: jest.Mock;
  };
  $transaction: jest.Mock;
}

function createPrismaMock(): PrismaMock {
  return {
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
    },
    session: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      deleteMany: jest.fn(),
    },
    $transaction: jest.fn(),
  };
}

function createRepository(prisma: PrismaMock): AuthenticationRepository {
  return new AuthenticationRepository(prisma as unknown as PrismaService);
}

describe('AuthenticationRepository', () => {
  it('crea y busca usuarios mediante el email normalizado recibido', async () => {
    const prisma = createPrismaMock();
    const repository = createRepository(prisma);
    prisma.user.create.mockResolvedValue(user);
    prisma.user.findUnique.mockResolvedValue({
      ...user,
      passwordHash: 'prepared-password-hash',
    });

    await repository.createUser({
      normalizedEmail: 'user@example.com',
      passwordHash: 'prepared-password-hash',
    });
    await repository.findUserByEmail('user@example.com');

    expect(prisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          email: 'user@example.com',
          passwordHash: 'prepared-password-hash',
        },
      }),
    );
    expect(prisma.user.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { email: 'user@example.com' } }),
    );
  });

  it('crea y consulta sesiones sin seleccionar hashes en la salida', async () => {
    const prisma = createPrismaMock();
    const repository = createRepository(prisma);
    prisma.session.create.mockResolvedValue(session);
    prisma.session.findUnique.mockResolvedValue(session);

    await repository.createSession({
      userId: user.id,
      tokenHash: 'prepared-token-hash',
      expiresAt,
    });
    await repository.findSessionByTokenHash('prepared-token-hash');

    expect(prisma.session.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          userId: user.id,
          tokenHash: 'prepared-token-hash',
          expiresAt,
        },
        select: expect.not.objectContaining({ tokenHash: true }),
      }),
    );
    expect(prisma.session.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { tokenHash: 'prepared-token-hash' },
        select: expect.not.objectContaining({ tokenHash: true }),
      }),
    );

    const query = prisma.session.findUnique.mock.calls[0]?.[0] as {
      select: { user: { select: Record<string, boolean> } };
    };
    expect(query.select.user.select).not.toHaveProperty('passwordHash');
  });

  it('consulta sólo sesiones posteriores al instante recibido sin renovarlas', async () => {
    const prisma = createPrismaMock();
    const repository = createRepository(prisma);
    const at = new Date('2026-07-14T10:00:00.000Z');
    prisma.session.findFirst.mockResolvedValue(session);

    await repository.findValidSessionByTokenHash('prepared-token-hash', at);

    expect(prisma.session.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          tokenHash: 'prepared-token-hash',
          expiresAt: { gt: at },
        },
      }),
    );
    expect(prisma.session).not.toHaveProperty('update');
  });

  it('revoca sesiones de forma idempotente mediante deleteMany', async () => {
    const prisma = createPrismaMock();
    const repository = createRepository(prisma);
    prisma.session.deleteMany.mockResolvedValue({ count: 0 });

    await expect(
      repository.revokeSessionByTokenHash('missing-token-hash'),
    ).resolves.toBeUndefined();
    expect(prisma.session.deleteMany).toHaveBeenCalledWith({
      where: { tokenHash: 'missing-token-hash' },
    });
  });

  it('crea el usuario y su primera sesión dentro de una sola transacción', async () => {
    const prisma = createPrismaMock();
    const repository = createRepository(prisma);
    const transaction = {
      user: { create: jest.fn().mockResolvedValue(user) },
      session: { create: jest.fn().mockResolvedValue(session) },
    };
    prisma.$transaction.mockImplementation(
      async (operation: (client: typeof transaction) => Promise<unknown>) =>
        operation(transaction),
    );

    await expect(
      repository.registerUserWithSession({
        normalizedEmail: user.email,
        passwordHash: 'prepared-password-hash',
        tokenHash: 'prepared-token-hash',
        expiresAt,
      }),
    ).resolves.toEqual({ user, session });

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(transaction.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          email: user.email,
          passwordHash: 'prepared-password-hash',
        },
      }),
    );
    expect(transaction.session.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          userId: user.id,
          tokenHash: 'prepared-token-hash',
          expiresAt,
        },
      }),
    );
  });

  it('traduce únicamente la violación de unicidad de email', async () => {
    const prisma = createPrismaMock();
    const repository = createRepository(prisma);
    const emailConflict = new Prisma.PrismaClientKnownRequestError(
      'Detalle interno de Prisma',
      {
        code: 'P2002',
        clientVersion: '6.19.2',
        meta: { target: ['email'] },
      },
    );
    prisma.user.create.mockRejectedValue(emailConflict);

    const result = repository.createUser({
      normalizedEmail: user.email,
      passwordHash: 'prepared-password-hash',
    });

    await expect(result).rejects.toMatchObject({
      name: 'EmailAlreadyRegisteredError',
      code: 'EMAIL_ALREADY_REGISTERED',
      message: 'EMAIL_ALREADY_REGISTERED',
    });
    await expect(result).rejects.toBeInstanceOf(EmailAlreadyRegisteredError);
  });

  it('no oculta otros errores de Prisma', async () => {
    const prisma = createPrismaMock();
    const repository = createRepository(prisma);
    const tokenConflict = new Prisma.PrismaClientKnownRequestError(
      'Detalle interno de Prisma',
      {
        code: 'P2002',
        clientVersion: '6.19.2',
        meta: { target: ['tokenHash'] },
      },
    );
    prisma.$transaction.mockRejectedValue(tokenConflict);

    await expect(
      repository.registerUserWithSession({
        normalizedEmail: user.email,
        passwordHash: 'prepared-password-hash',
        tokenHash: 'prepared-token-hash',
        expiresAt,
      }),
    ).rejects.toBe(tokenConflict);
  });
});

describe('PrismaService', () => {
  it('conecta y desconecta mediante el lifecycle de NestJS', async () => {
    const prisma = new PrismaService();
    const connect = jest.spyOn(prisma, '$connect').mockResolvedValue();
    const disconnect = jest.spyOn(prisma, '$disconnect').mockResolvedValue();

    await prisma.onModuleInit();
    await prisma.onModuleDestroy();

    expect(connect).toHaveBeenCalledTimes(1);
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});
