import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { UsersService }  from './users.service';
import { JwtAuthGuard }  from '../auth/guards/jwt.guard';
import { CurrentUser }   from '../auth/decorators/current-user.decorator';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private users: UsersService) {}

  @Get('me')
  getMe(@CurrentUser() user: { id: string }) {
    return this.users.findById(user.id);
  }

  @Patch('me')
  updateProfile(
    @CurrentUser() user: { id: string },
    @Body() body: { fullName?: string; phone?: string; address?: string },
  ) {
    return this.users.updateProfile(user.id, body);
  }

  @Patch('me/password')
  changePassword(
    @CurrentUser() user: { id: string },
    @Body() body: { currentPassword: string; newPassword: string },
  ) {
    return this.users.changePassword(user.id, body.currentPassword, body.newPassword);
  }

  @Patch('me/location')
  updateLocation(
    @CurrentUser() user: { id: string },
    @Body() body: { lat: number; lng: number },
  ) {
    return this.users.updateLocation(user.id, body.lat, body.lng);
  }

  @Patch('me/fcm-token')
  updateFcmToken(
    @CurrentUser() user: { id: string },
    @Body() body: { fcmToken: string },
  ) {
    return this.users.updateFcmToken(user.id, body.fcmToken);
  }
}