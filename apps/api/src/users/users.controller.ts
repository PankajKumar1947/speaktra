import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { Role } from '@repo/schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CompleteOnboardingDto } from './dto/complete-onboarding.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';
import type { Request } from 'express';
import {
  ApiUsersController,
  ApiCreateUser,
  ApiGetMe,
  ApiUpdateMe,
  ApiListUsers,
  ApiGetUser,
  ApiUpdateUser,
  ApiDeleteUser,
  ApiCompleteOnboarding,
} from './users.docs';

@ApiUsersController()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiCreateUser()
  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  create(@Body() createUserDto: CreateUserDto, @Req() req: Request) {
    console.log(req.user);
    return this.usersService.create(createUserDto);
  }

  @ApiGetMe()
  @Get('me')
  @UseGuards(AuthGuard)
  getMe(@Req() req: Request) {
    const userId = req.user?.sub as string;
    return this.usersService.findOne(userId);
  }

  @ApiUpdateMe()
  @Patch('me')
  @UseGuards(AuthGuard)
  updateMe(@Body() updateProfileDto: UpdateProfileDto, @Req() req: Request) {
    const userId = req.user?.sub as string;
    return this.usersService.update(
      userId,
      updateProfileDto as unknown as UpdateUserDto,
    );
  }

  @ApiListUsers()
  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findAll() {
    return this.usersService.findAll();
  }

  @ApiGetUser()
  @Get(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @ApiUpdateUser()
  @Patch(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @ApiDeleteUser()
  @Delete(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  @ApiCompleteOnboarding()
  @Patch('onboarding/complete')
  @UseGuards(AuthGuard)
  completeOnboarding(
    @Body() completeOnboardingDto: CompleteOnboardingDto,
    @Req() req: Request,
  ) {
    const userId = req.user?.sub as string;
    return this.usersService.completeOnboarding(userId, completeOnboardingDto);
  }
}
