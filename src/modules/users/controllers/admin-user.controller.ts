import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiExtraModels } from '@nestjs/swagger';

import { IdDto } from '@base/api/dtos';
import { Roles, RoleGroup } from '@base/authorization';
import { ApiOperation, ApiPaginatedResponse, ApiTagsAndBearer } from '@base/swagger';

import { EXTRA_MODELS } from '@modules/users/dtos/user.dto';
import { UserService } from '@modules/users/services/user.service';
import { UserEntity } from '@modules/users/entities/user.entity';
import { ListAdminUserQueryDto } from '@modules/users/dtos/admin-user.dto';

const userOther = 'user other';

@Roles(RoleGroup.Admins)
@ApiTagsAndBearer('Admin: User')
@Controller('users')
@ApiExtraModels(...EXTRA_MODELS)
export class AdminUserController {
  constructor(private readonly service: UserService) {}

  /* User other */
  @ApiOperation({ summary: `List ${userOther}` })
  @Get()
  @ApiPaginatedResponse(UserEntity)
  async listUser(@Query() query: ListAdminUserQueryDto) {
    return this.service.listWithPage(query);
  }

  @ApiOperation({ summary: `Retrieve ${userOther}` })
  @Get(':id')
  async findOne(@Param() params: IdDto): Promise<UserEntity> {
    return this.service.getById(params.id);
  }
}
