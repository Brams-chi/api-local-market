import { Controller, Post, Body, UsePipes } from '@nestjs/common';
import { AuthService }    from './auth.service';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { LoginDto, RegisterDto } from '../../shared';


@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('register')
  @UsePipes(new ZodValidationPipe(RegisterDto))
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  @UsePipes(new ZodValidationPipe(LoginDto))
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }
}