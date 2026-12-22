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
import { ArticleService } from './article.service';
import { Role } from '@repo/schema';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';
import {
  ApiArticleController,
  ApiCreateArticle,
  ApiListArticles,
  ApiListArticlesByDomain,
  ApiListArticlesByType,
  ApiGetArticle,
  ApiUpdateArticle,
  ApiDeleteArticle,
} from './article.docs';

@ApiArticleController()
@Controller('article')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @ApiCreateArticle()
  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  create(@Body() createArticleDto: CreateArticleDto) {
    return this.articleService.create(createArticleDto);
  }

  @ApiListArticles()
  @Get()
  findAll() {
    return this.articleService.findAll();
  }

  @ApiListArticlesByDomain()
  @Get('domain/:domain')
  findByDomain(@Param('domain') domain: string) {
    return this.articleService.findByDomain(domain);
  }

  @ApiListArticlesByType()
  @Get('type/:type')
  findByType(@Param('type') type: string) {
    return this.articleService.findByType(type);
  }

  @ApiGetArticle()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.articleService.findOne(id);
  }

  @ApiUpdateArticle()
  @Patch(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  update(@Param('id') id: string, @Body() updateArticleDto: UpdateArticleDto) {
    return this.articleService.update(id, updateArticleDto);
  }

  @ApiDeleteArticle()
  @Delete(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.articleService.remove(id);
  }
}
