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
  CreateBookmarkDto,
  EXTRA_MODELS,
  ListBookmarkQueryDto,
  UpdateBookmarkDto,
} from '@modules/bookmark/dtos/bookmark.dto';
import { SkipAuth, User, UserAuth } from '@modules/auth';

import { BookmarkService } from '../services/bookmark.service';
import { BookmarkEntity } from '../entities/bookmark.entity';

@ApiTagsAndBearer('Bookmark')
@Controller('bookmark')
@ApiExtraModels(...EXTRA_MODELS)
export class BookmarkController {
  constructor(private readonly service: BookmarkService) {}

  @Get(':id')
  @ApiRetrieveOperation()
  async retrieve(@Param() param: IdDto) {
    return this.service.getOneBy({ id: param.id });
  }

  @Get('book/:bookId')
  @ApiRetrieveOperation()
  async getByBookId(@Param('bookId') bookId: number, @UserAuth() user: User) {
    return this.service.getByBookId(bookId, user.id);
  }

  @Post()
  @ApiCreateOperation()
  async create(
    @AddCreatedByIdToBody()
    @Body()
    body: CreateBookmarkDto,
  ) {
    return this.service.create(body);
  }

  @Patch(':id')
  @ApiUpdateOperation()
  async update(
    @Param() param: IdDto,
    @AddUpdatedByIdToBody()
    @Body()
    body: UpdateBookmarkDto,
  ) {
    return this.service.updateById(param.id, body);
  }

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

@ApiTags('Bookmark')
@Controller('bookmark')
@SkipAuth()
@ApiExtraModels(...EXTRA_MODELS)
export class BookmarkPublicController {
  constructor(private readonly service: BookmarkService) {}

  @Get()
  @ApiListOperation()
  @ApiPaginatedResponse(BookmarkEntity)
  async list(@Query() query: ListBookmarkQueryDto) {
    return this.service.listWithPage(query);
  }
}
