import { Module }        from '@nestjs/common';
import { ConfigModule }  from '@nestjs/config';
import { validateEnv }   from './config/env.validation';
import { PrismaModule }  from './database/prisma.module';
import { AuthModule }    from './modules/auth/auth.module';
import { GeoModule }     from './modules/geo/geo.module';
import { OrdersModule }  from './modules/orders/orders.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { UsersModule } from './modules/users/users.module';
import { ProductsModule } from './modules/products/products.module';
import { BusinessModule } from './modules/business/business.module';
import { ReviewsModule } from './modules/reviews/reviews.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    PrismaModule,
    AuthModule,
    UsersModule,
    BusinessModule,
    GeoModule,
    OrdersModule,
    ProductsModule,
    ReviewsModule,
    NotificationsModule,
  ],
})
export class AppModule {}