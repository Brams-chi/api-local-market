import { Test }               from '@nestjs/testing';
import { AuthService }        from '../../src/modules/auth/auth.service';
import { PrismaService }      from '../../src/database/prisma.service';
import { JwtService }         from '@nestjs/jwt';
import { ConfigService }      from '@nestjs/config';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt            from 'bcryptjs';
import { UserRole } from '../../src/shared';

const mockUser = {
  id: 'uuid-1', email: 'test@test.com',
  passwordHash: bcrypt.hashSync('Password123!', 1),
  role: UserRole.BUYER, fullName: 'Test User', createdAt: new Date(),
};

describe('AuthService', () => {
  let service: AuthService;
  let prisma:  { user: { findUnique: jest.Mock; create: jest.Mock } };

  beforeEach(async () => {
    prisma = { user: { findUnique: jest.fn(), create: jest.fn() } };

    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService,  useValue: prisma },
        { provide: JwtService,     useValue: { sign: jest.fn().mockReturnValue('token-mock') } },
        { provide: ConfigService,  useValue: { get: jest.fn().mockReturnValue('secret') } },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  describe('register()', () => {
    it('should throw ConflictException when email exists', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      await expect(service.register({
        email: 'test@test.com', password: 'Password123!',
        fullName: 'Test', role: UserRole.BUYER,
      })).rejects.toThrow(ConflictException);
    });

    it('should return tokens when registration succeeds', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue(mockUser);

      const result = await service.register({
        email: 'new@test.com', password: 'Password123!',
        fullName: 'New User', role: UserRole.BUYER,
      });

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
    });
  });

  describe('login()', () => {
    it('should throw UnauthorizedException for wrong password', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      await expect(service.login({
        email: 'test@test.com', password: 'WrongPass',
      })).rejects.toThrow(UnauthorizedException);
    });

    it('should return tokens on valid credentials', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      const result = await service.login({
        email: 'test@test.com', password: 'Password123!',
      });
      expect(result.accessToken).toBe('token-mock');
    });
  });
});