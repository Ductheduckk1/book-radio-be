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
  CreateAlbumDto,
  EXTRA_MODELS,
  ListAlbumQueryDto,
  UpdateAlbumDto,
} from '@modules/albums/dtos/albums.dto';
import { SkipAuth, User, UserAuth } from '@modules/auth';

import { AlbumsService } from '../services/albums.service';
import { AlbumsEntity } from '../entities/albums.entity';

@ApiTagsAndBearer('Albums')
@Controller('albums')
@ApiExtraModels(...EXTRA_MODELS)
export class AlbumsController {
  constructor(private readonly service: AlbumsService) {}

  @Get('me')
  async retrieveSelf(@UserAuth() user: User) {
    return this.service.getFavoriteAlbums(user.id);
  }

  @Get(':id')
  @ApiRetrieveOperation()
  async retrieve(@Param() param: IdDto) {
    return this.service.getWithLikeCount(param.id);
  }

  @Get('artist/:id')
  @ApiRetrieveOperation()
  async getByArtistId(@Param() param: IdDto) {
    return this.service.getPopularAlbumsByArtist(param.id);
  }

  @Roles(RoleGroup.Admins)
  @Post()
  @ApiCreateOperation()
  async create(
    @AddCreatedByIdToBody()
    @Body()
    body: CreateAlbumDto,
  ) {
    return this.service.create(body);
  }

  @Patch(':id')
  @ApiUpdateOperation()
  async update(
    @Param() param: IdDto,
    @AddUpdatedByIdToBody()
    @Body()
    body: UpdateAlbumDto,
  ) {
    return this.service.updateById(param.id, body);
  }

  @Delete('bulk-delete')
  @ApiBulkDeleteOperation()
  async bulkDelete(@UserAuth() user: User, @Body() data: IdsDto) {
    const records = await this.service.find({
      where: { id: In(data.ids) },
      // relations: { solutions: true, guides: true },
    });
    return await this.service.preSoftDelete({ id: In(data.ids) }, user.id, {
      extraData: { records },
    });
  }
}

@ApiTags('Albums')
@Controller('albums')
@SkipAuth()
@ApiExtraModels(...EXTRA_MODELS)
export class AlbumsPublicController {
  constructor(private readonly service: AlbumsService) {}

  @Get()
  @ApiListOperation()
  @ApiPaginatedResponse(AlbumsEntity)
  async list(@Query() query: ListAlbumQueryDto) {
    return this.service.listWithPage(query);
  }
}
