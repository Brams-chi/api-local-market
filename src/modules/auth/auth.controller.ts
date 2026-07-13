// apps/backend/src/modules/auth/auth.controller.ts — actualizar

import { Controller, Post, Body } from '@nestjs/common';
import { AuthService }    from './auth.service';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { RegisterBuyerDto, RegisterBusinessDto, LoginDto } from '../../shared';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('register/buyer')
  registerBuyer(@Body(new ZodValidationPipe(RegisterBuyerDto)) dto: RegisterBuyerDto) {
    return this.auth.registerBuyer(dto);
  }

  @Post('register/business')
  registerBusiness(@Body(new ZodValidationPipe(RegisterBusinessDto)) dto: RegisterBusinessDto) {
    return this.auth.registerBusiness(dto);
  }

  @Post('login')
  login(@Body(new ZodValidationPipe(LoginDto)) dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Post('refresh')
refresh(@Body() body: { refreshToken: string }) {
  return this.auth.refresh(body.refreshToken);
}
}