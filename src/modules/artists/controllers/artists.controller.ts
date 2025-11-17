import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiExtraModels } from '@nestjs/swagger';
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
  CreateArtistDto,
  EXTRA_MODELS,
  ListArtistQueryDto,
  UpdateArtistDto,
} from '@modules/artists/dtos/artists.dto';
import { User, UserAuth } from '@modules/auth';

import { ArtistsService } from '../services/artists.service';
import { ArtistsEntity } from '../entities/artists.entity';

@ApiTagsAndBearer('Artists')
@Controller('artists')
@ApiExtraModels(...EXTRA_MODELS)
export class ArtistsController {
  constructor(private readonly service: ArtistsService) {}

  @Get(':id')
  @ApiRetrieveOperation()
  async retrieve(@Param() param: IdDto, @UserAuth() user: User) {
    return this.service.getOne({ where: { id: param.id } }, { user });
  }

  @Roles(RoleGroup.Admins)
  @Post()
  @ApiCreateOperation()
  async create(
    @AddCreatedByIdToBody()
    @Body()
    body: CreateArtistDto,
  ) {
    console.log('Creating artist with body:', body);
    return this.service.create(body);
  }

  @Roles(RoleGroup.Admins)
  @Patch(':id')
  @ApiUpdateOperation()
  async update(
    @Param() param: IdDto,
    @AddUpdatedByIdToBody()
    @Body()
    body: UpdateArtistDto,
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

@ApiTagsAndBearer('Artists')
@Controller('artists')
@ApiExtraModels(...EXTRA_MODELS)
export class ArtistPublicController {
  constructor(private readonly service: ArtistsService) {}

  @Get()
  @ApiListOperation()
  @ApiPaginatedResponse(ArtistsEntity)
  async list(@Query() query: ListArtistQueryDto, @UserAuth() user: User) {
    return this.service.listWithPage(query, { user });
  }

  @Get('me')
  @ApiListOperation({ summary: 'Danh sách artist mà tôi follow' })
  @ApiPaginatedResponse(ArtistsEntity)
  async myFollowedArtists(@Query() query: ListArtistQueryDto, @UserAuth() user: User) {
    return this.service.listWithPage(
      {
        ...query,
        filter: {
          ...(query.filter || {}),
          userId: user.id,
          isFollowed: true,
        },
      },
      { user },
    );
  }
}
