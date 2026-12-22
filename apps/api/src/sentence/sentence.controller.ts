import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { SentenceService } from './sentence.service';
import { Role } from '@repo/schema';
import { CreateSentenceDto } from './dto/create-sentence.dto';
import { UpdateSentenceDto } from './dto/update-sentence.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';
import {
  ApiSentenceController,
  ApiCreateSentence,
  ApiListSentences,
  ApiListSentencesByDomain,
  ApiGetSentence,
  ApiUpdateSentence,
  ApiDeleteSentence,
} from './sentence.docs';

@ApiSentenceController()
@Controller('sentence')
export class SentenceController {
  constructor(private readonly sentenceService: SentenceService) {}

  @ApiCreateSentence()
  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  create(@Body() createSentenceDto: CreateSentenceDto) {
    return this.sentenceService.create(createSentenceDto);
  }

  @ApiListSentences()
  @Get()
  findAll() {
    return this.sentenceService.findAll();
  }

  @ApiListSentencesByDomain()
  @Get('domain/:domain')
  findByDomain(@Param('domain') domain: string) {
    return this.sentenceService.findByDomain(domain);
  }

  @ApiGetSentence()
  @Get(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findOne(@Param('id') id: string) {
    return this.sentenceService.findOne(id);
  }

  @ApiUpdateSentence()
  @Patch(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  update(
    @Param('id') id: string,
    @Body() updateSentenceDto: UpdateSentenceDto,
  ) {
    return this.sentenceService.update(id, updateSentenceDto);
  }

  @ApiDeleteSentence()
  @Delete(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.sentenceService.remove(id);
  }
}
