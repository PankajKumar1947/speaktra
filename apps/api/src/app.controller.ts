import { Controller, Get, Version, VERSION_NEUTRAL } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiAppController, ApiGetHello } from './app.docs';

@ApiAppController()
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @ApiGetHello()
  @Get()
  @Version(VERSION_NEUTRAL)
  getHello(): string {
    return this.appService.getHello();
  }
}
