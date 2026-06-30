import {
  Injectable, UnauthorizedException, ConflictException,
} from '@nestjs/common';
import { JwtService }    from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt       from 'bcryptjs';
import { PrismaService } from '../../database/prisma.service';
import { LoginDto, RegisterDto } from '../../shared';
import { APP_CONSTANTS } from '../../shared/constant';


@Injectable()
export class AuthService {
  constructor(
    private prisma:  PrismaService,
    private jwt:     JwtService,
    private config:  ConfigService,
  ) {}

 async login(dto: LoginDto) {
  const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
  if (!user) throw new UnauthorizedException('Credenciales inválidas');

  const valid = await bcrypt.compare(dto.password, user.passwordHash);
  if (!valid) throw new UnauthorizedException('Credenciales inválidas');

  return this._signTokens(user);
}

async register(dto: RegisterDto) {
  const exists = await this.prisma.user.findUnique({ where: { email: dto.email } });
  if (exists) throw new ConflictException('Email ya registrado');

  const passwordHash = await bcrypt.hash(dto.password, APP_CONSTANTS.BCRYPT_ROUNDS);

  const user = await this.prisma.user.create({
    data: {
      email:        dto.email,
      passwordHash,
      fullName:     dto.fullName,
      phone:        dto.phone,
      role:         dto.role,
    },
  });

  return this._signTokens(user);
}

private _signTokens(user: { id: string; email: string; role: string; fullName: string }) {
  const payload = { sub: user.id, email: user.email, role: user.role };

  const accessToken = this.jwt.sign(payload, {
    secret:    this.config.get('JWT_SECRET'),
    expiresIn: APP_CONSTANTS.ACCESS_TOKEN_TTL_SECONDS,
  });

  const refreshToken = this.jwt.sign(payload, {
    secret:    this.config.get('JWT_REFRESH_SECRET'),
    expiresIn: APP_CONSTANTS.REFRESH_TOKEN_TTL_SECONDS,
  });

  return {
    accessToken,
    refreshToken,
    expiresIn: APP_CONSTANTS.ACCESS_TOKEN_TTL_SECONDS,
    user: {
      id:       user.id,
      email:    user.email,
      role:     user.role,
      fullName: user.fullName,
    },
  };
}
}