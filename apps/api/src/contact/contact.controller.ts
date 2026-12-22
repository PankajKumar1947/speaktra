import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ContactService } from './contact.service';
import { CreateContactMessageDto } from './dto/create-contact-message.dto';
import { UpdateContactMessageDto } from './dto/update-contact-message.dto';
import { Role } from '@repo/schema';
import { AuthGuard } from 'src/auth/auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';
import {
  ApiContactController,
  ApiCreateContactMessage,
  ApiListContactMessages,
  ApiGetContactMessage,
  ApiUpdateContactMessage,
} from './contact.docs';

@ApiContactController()
@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @ApiCreateContactMessage()
  @Post()
  create(@Body() createContactMessageDto: CreateContactMessageDto) {
    return this.contactService.create(createContactMessageDto);
  }

  @ApiListContactMessages()
  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findAll() {
    return this.contactService.findAll();
  }

  @ApiGetContactMessage()
  @Get(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findOne(@Param('id') id: string) {
    return this.contactService.findOne(id);
  }

  @ApiUpdateContactMessage()
  @Patch(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  update(
    @Param('id') id: string,
    @Body() updateContactMessageDto: UpdateContactMessageDto,
  ) {
    return this.contactService.update(id, updateContactMessageDto);
  }
}
