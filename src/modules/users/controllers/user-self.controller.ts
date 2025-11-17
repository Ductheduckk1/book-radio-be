import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiExtraModels } from '@nestjs/swagger';

import { ApiOperation, ApiTagsAndBearer } from '@base/swagger';

import { User, UserAuth } from '@modules/auth';
import { EXTRA_MODELS, UpdateMeDto } from '@modules/users/dtos/user.dto';

import { UserService } from '../services/user.service';

const userSelf = 'user self';

@ApiTagsAndBearer('User')
@Controller('users/me')
@ApiExtraModels(...EXTRA_MODELS)
export class UserSelfController {
  constructor(private readonly serivce: UserService) {}

  /* Self */
  @ApiOperation({ summary: `Retrieve ${userSelf}` })
  @Get()
  async getMe(@UserAuth() user: User) {
    return {
      ...(await this.serivce.getOneBy({ id: user.id })),
    };
  }

  @ApiOperation({ summary: `Retrieve ${userSelf}` })
  @Patch()
  async updateMe(@UserAuth() user: User, @Body() dto: UpdateMeDto) {
    return {
      ...(await this.serivce.updateMe(user.id, dto)),
    };
  }
}
