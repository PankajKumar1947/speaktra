import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
  ParseIntPipe,
} from '@nestjs/common';
import { Domain, Level, Role } from '@repo/schema';
import { AuthGuard } from 'src/auth/auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';
import type { AuthenticatedRequest } from 'src/auth/auth.guard';
import { DailyLessonService } from './daily-lesson.service';
import { TriggerDailyLessonGenerationDto } from './dto/trigger-generation.dto';
import { SetLessonModuleCompletionDto } from './dto/set-lesson-module-completion.dto';
import {
  ApiDailyLessonController,
  ApiGenerateDailyLesson,
  ApiGetCompletionHistory,
  ApiGetDailyLessonForUser,
  ApiGetDailyLessonBySequence,
  ApiGetLessonCompletion,
  ApiSetLessonModuleCompletion,
  ApiListDailyLessons,
  ApiGetDailyLessonById,
  ApiGetDailyLessonVocabularies,
  ApiGetDailyLessonSentences,
  ApiGetDailyLessonArticles,
} from './daily-lesson.docs';

@ApiDailyLessonController()
@Controller('daily-lesson')
export class DailyLessonController {
  constructor(private readonly dailyLessonService: DailyLessonService) {}

  @ApiGenerateDailyLesson()
  @Post('generate')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async generate(@Body() dto?: TriggerDailyLessonGenerationDto) {
    return this.dailyLessonService.triggerGeneration(dto);
  }

  @ApiGetDailyLessonForUser()
  @Get('user')
  @UseGuards(AuthGuard)
  async getDailyLessonForUser(
    @Req() req: AuthenticatedRequest,
    @Query('date') date?: string,
  ) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }
    return this.dailyLessonService.getDailyLessonForUser(userId, date);
  }

  @ApiGetCompletionHistory()
  @Get('user/completion-history')
  @UseGuards(AuthGuard)
  async getCompletionHistory(@Req() req: AuthenticatedRequest) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }
    return this.dailyLessonService.getCompletionHistory(userId);
  }

  @ApiGetDailyLessonBySequence()
  @Get('sequence')
  @UseGuards(AuthGuard)
  async findBySequence(
    @Req() req: AuthenticatedRequest,
    @Query('domain') domain: Domain,
    @Query('level') level: Level,
    @Query('sequenceNumber', ParseIntPipe) sequenceNumber: number,
  ) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    if (sequenceNumber < 1) {
      throw new NotFoundException('Daily lesson sequence must be at least 1');
    }

    const currentSequenceNumber =
      await this.dailyLessonService.getCurrentSequenceForUser(userId);

    if (sequenceNumber > currentSequenceNumber) {
      throw new ForbiddenException(
        'Future daily lessons are not available yet',
      );
    }

    const lesson = await this.dailyLessonService.findBySequence(
      domain,
      level,
      sequenceNumber,
    );
    return this.dailyLessonService.withCompletion(userId, lesson);
  }

  @ApiGetLessonCompletion()
  @Get(':id/completion')
  @UseGuards(AuthGuard)
  async getLessonCompletion(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }
    return this.dailyLessonService.getLessonCompletion(userId, id);
  }

  @ApiSetLessonModuleCompletion()
  @Patch(':id/modules/:module/completion')
  @UseGuards(AuthGuard)
  async setLessonModuleCompletion(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Param('module') module: string,
    @Body() dto: SetLessonModuleCompletionDto,
  ) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }
    return this.dailyLessonService.setLessonModuleCompletion(
      userId,
      id,
      module,
      dto.completed,
    );
  }

  @ApiListDailyLessons()
  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async findAll(
    @Query('domain') domain?: Domain,
    @Query('level') level?: Level,
    @Query('skip') skip?: string,
    @Query('limit') limit?: string,
  ) {
    const filter: Record<string, unknown> = {};
    if (domain) filter.domain = domain;
    if (level) filter.level = level;

    return this.dailyLessonService.findAll(filter, {
      skip: skip ? parseInt(skip, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @ApiGetDailyLessonById()
  @Get(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async findById(@Param('id') id: string) {
    return this.dailyLessonService.findById(id);
  }

  @ApiGetDailyLessonVocabularies()
  @Get(':id/vocabularies')
  @UseGuards(AuthGuard)
  async getDailyVocabularies(@Param('id') id: string) {
    return this.dailyLessonService.getDailyVocabularies(id);
  }

  @ApiGetDailyLessonSentences()
  @Get(':id/sentences')
  @UseGuards(AuthGuard)
  async getDailySentences(@Param('id') id: string) {
    return this.dailyLessonService.getDailySentences(id);
  }

  @ApiGetDailyLessonArticles()
  @Get(':id/articles')
  @UseGuards(AuthGuard)
  async getDailyArticles(@Param('id') id: string) {
    return this.dailyLessonService.getDailyArticles(id);
  }
}
