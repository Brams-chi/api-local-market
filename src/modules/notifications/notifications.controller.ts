import { Controller, Get, Patch, Param, Query,
         UseGuards, DefaultValuePipe, ParseIntPipe } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard }         from '../auth/guards/jwt.guard';
import { CurrentUser }          from '../auth/decorators/current-user.decorator';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private notifs: NotificationsService) {}

  @Get()
  getAll(
    @CurrentUser() user: { id: string },
    @Query('page',  new DefaultValuePipe(1),  ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.notifs.getForUser(user.id, page, limit);
  }

  @Patch(':id/read')
  markRead(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.notifs.markRead(id, user.id);
  }
}