import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../database/prisma.service';

export interface CreateUserInput {
  normalizedEmail: string;
  passwordHash: string;
}

export interface CreateSessionInput {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

export interface RegisterUserWithSessionInput extends CreateUserInput {
  tokenHash: string;
  expiresAt: Date;
}

export interface PersistedUser {
  id: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserCredentials extends PersistedUser {
  passwordHash: string;
}

export interface PersistedSession {
  id: string;
  userId: string;
  createdAt: Date;
  expiresAt: Date;
  user: Pick<PersistedUser, 'id' | 'email' | 'createdAt'>;
}

export interface RegisteredUserWithSession {
  user: PersistedUser;
  session: PersistedSession;
}

export class EmailAlreadyRegisteredError extends Error {
  readonly code = 'EMAIL_ALREADY_REGISTERED' as const;

  constructor() {
    super('EMAIL_ALREADY_REGISTERED');
    this.name = 'EmailAlreadyRegisteredError';
  }
}

const userSelect = {
  id: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

const userCredentialsSelect = {
  ...userSelect,
  passwordHash: true,
} satisfies Prisma.UserSelect;

const sessionSelect = {
  id: true,
  userId: true,
  createdAt: true,
  expiresAt: true,
  user: {
    select: {
      id: true,
      email: true,
      createdAt: true,
    },
  },
} satisfies Prisma.SessionSelect;

@Injectable()
export class AuthenticationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createUser(input: CreateUserInput): Promise<PersistedUser> {
    return this.translateEmailUniquenessError(() =>
      this.prisma.user.create({
        data: {
          email: input.normalizedEmail,
          passwordHash: input.passwordHash,
        },
        select: userSelect,
      }),
    );
  }

  async findUserByEmail(
    normalizedEmail: string,
  ): Promise<UserCredentials | null> {
    return this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: userCredentialsSelect,
    });
  }

  async createSession(input: CreateSessionInput): Promise<PersistedSession> {
    return this.prisma.session.create({
      data: input,
      select: sessionSelect,
    });
  }

  async findSessionByTokenHash(
    tokenHash: string,
  ): Promise<PersistedSession | null> {
    return this.prisma.session.findUnique({
      where: { tokenHash },
      select: sessionSelect,
    });
  }

  async findValidSessionByTokenHash(
    tokenHash: string,
    at: Date,
  ): Promise<PersistedSession | null> {
    return this.prisma.session.findFirst({
      where: {
        tokenHash,
        expiresAt: { gt: at },
      },
      select: sessionSelect,
    });
  }

  async revokeSessionByTokenHash(tokenHash: string): Promise<void> {
    await this.prisma.session.deleteMany({ where: { tokenHash } });
  }

  async registerUserWithSession(
    input: RegisterUserWithSessionInput,
  ): Promise<RegisteredUserWithSession> {
    return this.translateEmailUniquenessError(() =>
      this.prisma.$transaction(async (transaction) => {
        const user = await transaction.user.create({
          data: {
            email: input.normalizedEmail,
            passwordHash: input.passwordHash,
          },
          select: userSelect,
        });
        const session = await transaction.session.create({
          data: {
            userId: user.id,
            tokenHash: input.tokenHash,
            expiresAt: input.expiresAt,
          },
          select: sessionSelect,
        });

        return { user, session };
      }),
    );
  }

  private async translateEmailUniquenessError<T>(
    operation: () => Promise<T>,
  ): Promise<T> {
    try {
      return await operation();
    } catch (error: unknown) {
      if (isEmailUniqueConstraintError(error)) {
        throw new EmailAlreadyRegisteredError();
      }

      throw error;
    }
  }
}

function isEmailUniqueConstraintError(error: unknown): boolean {
  if (
    !(error instanceof Prisma.PrismaClientKnownRequestError) ||
    error.code !== 'P2002'
  ) {
    return false;
  }

  const target = error.meta?.target;

  return (
    target === 'email' ||
    (Array.isArray(target) &&
      target.some((field: unknown) => field === 'email'))
  );
}
