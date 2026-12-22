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
import { VocabularyService } from './vocabulary.service';
import { Role } from '@repo/schema';
import { CreateVocabularyDto } from './dto/create-vocabulary.dto';
import { UpdateVocabularyDto } from './dto/update-vocabulary.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';
import {
  ApiVocabularyController,
  ApiCreateVocabulary,
  ApiListVocabularies,
  ApiListVocabulariesByDomain,
  ApiGetVocabulary,
  ApiUpdateVocabulary,
  ApiDeleteVocabulary,
} from './vocabulary.docs';

@ApiVocabularyController()
@Controller('vocabulary')
export class VocabularyController {
  constructor(private readonly vocabularyService: VocabularyService) {}

  @ApiCreateVocabulary()
  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  create(@Body() createVocabularyDto: CreateVocabularyDto) {
    return this.vocabularyService.create(createVocabularyDto);
  }

  @ApiListVocabularies()
  @Get()
  findAll() {
    return this.vocabularyService.findAll();
  }

  @ApiListVocabulariesByDomain()
  @Get('domain/:domain')
  findByDomain(@Param('domain') domain: string) {
    return this.vocabularyService.findByDomain(domain);
  }

  @ApiGetVocabulary()
  @Get(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findOne(@Param('id') id: string) {
    return this.vocabularyService.findOne(id);
  }

  @ApiUpdateVocabulary()
  @Patch(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  update(
    @Param('id') id: string,
    @Body() updateVocabularyDto: UpdateVocabularyDto,
  ) {
    return this.vocabularyService.update(id, updateVocabularyDto);
  }

  @ApiDeleteVocabulary()
  @Delete(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.vocabularyService.remove(id);
  }
}
