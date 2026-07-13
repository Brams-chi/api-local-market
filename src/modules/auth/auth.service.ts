// apps/backend/src/modules/auth/auth.service.ts

import {
  Injectable, UnauthorizedException, ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../database/prisma.service';
import {
  LoginDto, RegisterBuyerDto, RegisterBusinessDto,
} from '../../shared';
import { APP_CONSTANTS } from '../../shared/constant';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
  ) { }

  // ────────────────────────────────────────────────────────────────── LOGIN
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Credenciales inválidas');

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Credenciales inválidas');

    return this._signTokens(user);
  }

  // ──────────────────────────────────────────────────────── REGISTER BUYER
  async registerBuyer(dto: RegisterBuyerDto) {
    await this._assertUniqueEmailAndRut(dto.email, dto.rut);

    const passwordHash = await bcrypt.hash(dto.password, APP_CONSTANTS.BCRYPT_ROUNDS);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        fullName: dto.fullName,
        rut: this._normalizeRut(dto.rut),
        birthDate: new Date(dto.birthDate),
        phone: dto.phone,
        address: dto.address,
        role: dto.role,
      },
    });

    return this._signTokens(user);
  }

  // ───────────────────────────────────────────────────── REGISTER BUSINESS
  async registerBusiness(dto: RegisterBusinessDto) {
    await this._assertUniqueEmailAndRut(dto.email, dto.rut);

    const normalizedBusinessRut = this._normalizeRut(dto.businessRut);
    const businessRutExists = await this.prisma.business.findUnique({
      where: { businessRut: normalizedBusinessRut },
    });
    if (businessRutExists) throw new ConflictException('RUT de negocio ya registrado');

    const passwordHash = await bcrypt.hash(dto.password, APP_CONSTANTS.BCRYPT_ROUNDS);

    // Transacción atómica — si falla la creación del negocio, el usuario tampoco se crea
    const user = await this.prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          email: dto.email,
          passwordHash,
          fullName: dto.fullName,
          rut: this._normalizeRut(dto.rut),
          birthDate: new Date(dto.birthDate),
          phone: dto.phone,
          role: dto.role,
        },
      });

      await tx.business.create({
        data: {
          ownerId: createdUser.id,
          name: dto.businessName,
          businessRut: normalizedBusinessRut,
          category: dto.category,
          description: dto.description,
          lat: dto.lat,
          lng: dto.lng,
          schedule: {},
          contactInfo: { phone: dto.phone },
          ordersEnabled: false,
          isVerified: false, // pendiente de revisión manual futura
        },
      });

      return createdUser;
    });

    return this._signTokens(user);
  }

  // ──────────────────────────────────────────────────────── PRIVATE HELPERS
  private async _assertUniqueEmailAndRut(email: string, rut: string) {
    const normalizedRut = this._normalizeRut(rut);

    const [emailExists, rutExists] = await Promise.all([
      this.prisma.user.findUnique({ where: { email } }),
      this.prisma.user.findUnique({ where: { rut: normalizedRut } }),
    ]);

    if (emailExists) throw new ConflictException('Email ya registrado');
    if (rutExists) throw new ConflictException('RUT ya registrado');
  }

  private _normalizeRut(rut: string): string {
    return rut.replace(/\./g, '').replace(/-/g, '').toUpperCase();
  }

  private _signTokens(user: { id: string; email: string; role: string; fullName: string }) {
    const payload = { sub: user.id, email: user.email, role: user.role };

    const accessToken = this.jwt.sign(payload, {
      secret: this.config.get('JWT_SECRET'),
      expiresIn: APP_CONSTANTS.ACCESS_TOKEN_TTL_SECONDS,
    });

    const refreshToken = this.jwt.sign(payload, {
      secret: this.config.get('JWT_REFRESH_SECRET'),
      expiresIn: APP_CONSTANTS.REFRESH_TOKEN_TTL_SECONDS,
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: APP_CONSTANTS.ACCESS_TOKEN_TTL_SECONDS,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
      },
    };
  }

  async refresh(refreshToken: string) {
    try {
      const payload = this.jwt.verify(refreshToken, {
        secret: this.config.get('JWT_REFRESH_SECRET'),
      }) as { sub: string; email: string; role: string };

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true, email: true, role: true, fullName: true },
      });

      if (!user) throw new UnauthorizedException('Token inválido');

      return this._signTokens(user);
    } catch {
      throw new UnauthorizedException('Refresh token inválido o expirado');
    }
  }
}