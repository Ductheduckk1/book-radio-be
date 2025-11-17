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
  CreateChapterDto,
  EXTRA_MODELS,
  ListChapterQueryDto,
  UpdateChapterDto,
} from '@modules/chapter/dtos/chapter.dto';
import { SkipAuth, User, UserAuth } from '@modules/auth';

import { ChapterService } from '../services/chapter.service';
import { ChapterEntity } from '../entities/chapter.entity';

@SkipAuth()
@ApiTagsAndBearer('Chapter')
@Controller('chapter')
@ApiExtraModels(...EXTRA_MODELS)
export class ChapterController {
  constructor(private readonly service: ChapterService) {}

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
    body: CreateChapterDto,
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
    body: UpdateChapterDto,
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

  @Get('/book/:bookId')
  async getByBook(@Param('bookId') bookId: number) {
    return this.service.getManyBy({ bookId });
  }
}

@ApiTags('Chapter')
@Controller('chapter')
@SkipAuth()
@ApiExtraModels(...EXTRA_MODELS)
export class ChapterPublicController {
  constructor(private readonly service: ChapterService) {}

  @Get()
  @ApiListOperation()
  @ApiPaginatedResponse(ChapterEntity)
  async list(@Query() query: ListChapterQueryDto) {
    return this.service.listWithPage(query);
  }
}
