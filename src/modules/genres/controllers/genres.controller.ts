import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiExtraModels, ApiTags } from '@nestjs/swagger';
import { In } from 'typeorm';

import {
  ApiBulkDeleteOperation,
  ApiCreateOperation,
  ApiListOperation,
  ApiPaginatedResponse,
  ApiRetrieveOperation,
  ApiTagsAndBearer,
  ApiUpdateOperation,
} from '@base/swagger';
import { IdDto, IdsDto } from '@base/api/dtos';
import { AddCreatedByIdToBody, AddUpdatedByIdToBody } from '@base/api';
import { RoleGroup, Roles } from '@base/authorization';

import {
  CreateGenreDto,
  EXTRA_MODELS,
  ListGenreQueryDto,
  UpdateGenreDto,
} from '@modules/genres/dtos/genres.dto';
import { SkipAuth, User, UserAuth } from '@modules/auth';

import { GenresService } from '../services/genres.service';
import { GenresEntity } from '../entities/genres.entity';

@SkipAuth()
@ApiTagsAndBearer('Genres')
@Controller('genres')
@ApiExtraModels(...EXTRA_MODELS)
export class GenresController {
  constructor(private readonly service: GenresService) {}

  @Get(':id')
  @ApiRetrieveOperation()
  async retrieve(@Param() param: IdDto) {
    return this.service.getOneBy({ id: param.id });
  }

  @Roles(RoleGroup.Admins)
  @Post()
  @ApiCreateOperation()
  async create(
    @AddCreatedByIdToBody()
    @Body()
    body: CreateGenreDto,
  ) {
    return this.service.create(body);
  }

  @Roles(RoleGroup.Admins)
  @Patch(':id')
  @ApiUpdateOperation()
  async update(
    @Param() param: IdDto,
    @AddUpdatedByIdToBody()
    @Body()
    body: UpdateGenreDto,
  ) {
    return this.service.updateById(param.id, body);
  }

  @Roles(RoleGroup.Admins)
  @Delete('bulk-delete')
  @ApiBulkDeleteOperation()
  async bulkDelete(@UserAuth() user: User, @Body() data: IdsDto) {
    const records = await this.service.find({
      where: { id: In(data.ids) },
    });
    return await this.service.preSoftDelete({ id: In(data.ids) }, user.id, {
      extraData: { records },
    });
  }
}

@ApiTags('Genres')
@Controller('genres')
@SkipAuth()
@ApiExtraModels(...EXTRA_MODELS)
export class GenresPublicController {
  constructor(private readonly service: GenresService) {}

  @Get()
  @ApiListOperation()
  @ApiPaginatedResponse(GenresEntity)
  async list(@Query() query: ListGenreQueryDto) {
    return this.service.listWithPage(query);
  }
}
