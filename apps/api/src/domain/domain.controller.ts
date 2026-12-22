import { Controller, Get } from '@nestjs/common';
import { DomainService } from './domain.service';
import { ApiDomainController, ApiListDomains } from './domain.docs';

@ApiDomainController()
@Controller('domain')
export class DomainController {
  constructor(private readonly domainService: DomainService) {}

  @ApiListDomains()
  @Get()
  findAll() {
    return this.domainService.findAll();
  }
}
