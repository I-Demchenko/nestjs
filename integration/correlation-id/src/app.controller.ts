import { Controller, Get, Logger } from '@nestjs/common';

@Controller()
export class AppController {
  private readonly logger = new Logger(AppController.name);

  @Get()
  getHello() {
    this.logger.log('Hello world');
    return 'Hello world';
  }

  @Get('delay')
  async getDelay() {
    this.logger.log('Delay start');
    await new Promise(resolve => setTimeout(resolve, 100));
    this.logger.log('Delay end');
    return 'Delay done';
  }
}
