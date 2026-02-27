/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Res,
  Req,
} from '@nestjs/common';
import type { Response, Request } from 'express';
import { UsersService } from './users.service';
import { CreateUserDto } from './create-user.dto';
import { UpdateUserDto } from './update-user.dto';
import { User } from 'src/entities/entities/User';
import { UserLogin } from './user-login.dto';
import { UserPartialDto } from './user-partial.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  getAll(): Promise<User[]> {
    return this.usersService.findAll();
  }

  @Get('/info')
  getOne(@Req() req: Request): Promise<User> {
    return this.usersService.findOne(req.cookies.userId);
  }

  @Post('login')
  async login(
    @Res({ passthrough: true }) res: Response,
    @Body() data: UserLogin,
  ): Promise<UserPartialDto> {
    const dataAPi = await this.usersService.findUserByLoginAction(
      data.email,
      data.password,
    );

    res.cookie('userId', dataAPi.id, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 1000 * 60 * 60 * 125,
    });

    return dataAPi;
  }

  @Post()
  async create(
    @Res() res: Response,
    @Body() dto: CreateUserDto,
  ): Promise<User> {
    const dataAPi = await this.usersService.create(dto);
    res.cookie('userId', dataAPi.id, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 1000 * 60 * 60 * 125,
    });
    return dataAPi
  }

  @Patch('/info')
  update(@Req() req: Request, @Body() dto: UpdateUserDto): Promise<User> {
    return this.usersService.update(req.cookies.userId, dto);
  }

  @Delete('/info')
  remove(@Req() req: Request): Promise<User> {
    return this.usersService.remove(req.cookies.userId);
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response): { ok: true } {
    res.clearCookie('userId');
    return { ok: true };
  }
}
