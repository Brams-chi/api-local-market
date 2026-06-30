import { Module }             from '@nestjs/common';
import { BusinessController } from './business.controller';
import { BusinessService }    from './business.service';
import { GeoModule }          from '../geo/geo.module';

@Module({
  imports:     [GeoModule],
  controllers: [BusinessController],
  providers:   [BusinessService],
  exports:     [BusinessService],
})
export class BusinessModule {}