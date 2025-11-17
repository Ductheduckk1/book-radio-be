import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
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
import { IdDto, IdsDto, PaginationSpecificationDto } from '@base/api/dtos';
import { AddCreatedByIdToBody, AddUpdatedByIdToBody } from '@base/api';

import {
  CreateBookDto,
  EXTRA_MODELS,
  ListBookQueryDto,
  UpdateBookDto,
} from '@modules/books/dtos/books.dto';
import { SkipAuth, User, UserAuth } from '@modules/auth';

import { BooksService } from '../services/books.service';
import { BooksEntity } from '../entities/books.entity';

@ApiTagsAndBearer('Books')
@Controller('books')
@ApiExtraModels(...EXTRA_MODELS)
export class BooksController {
  constructor(private readonly service: BooksService) { }

  @Get('reading-history')
  async getReadingHistory(
    @UserAuth() user: User,
    @Query() page: PaginationSpecificationDto,
  ) {
    return this.service.getReadingHistory(user.id, page);
  }

  @Get('continue-reading')
  async getContinueReading(
    @UserAuth() user: User,
    @Query() page: PaginationSpecificationDto,
  ) {
    return this.service.getContinueReading(user.id, page);
  }

  @Get('liked')
  async getLikedBooks(
    @UserAuth() user: User,
    @Query() page: PaginationSpecificationDto,
  ) {
    return this.service.getLikedBooks(user.id, page);
  }

  @Get('most-liked')
  async getMostLikedBooks(@Query() page: PaginationSpecificationDto) {
    return this.service.getMostLikedBooks(page);
  }

  @Get(':id')
  @ApiRetrieveOperation()
  async retrieve(@Param() param: IdDto, @UserAuth() user: User) {
    return this.service.getOneWithStats(param.id, user.id);
  }

  @Get('next/:id')
  async getNextRandom(@Param() param: IdDto) {
    return this.service.getNextBook(param.id);
  }

  @Get('artist/:id')
  async getByArtistId(@Param() param: IdDto, @Query() page: PaginationSpecificationDto) {
    return this.service.getBooksByArtist(param.id, page);
  }

  @Post()
  @ApiCreateOperation()
  async create(
    @AddCreatedByIdToBody()
    @Body()
    body: CreateBookDto,
  ) {
    console.log('Creating book with body:', body);
    return this.service.create(body);
  }

  @Patch(':id')
  @ApiUpdateOperation()
  async update(
    @Param() param: IdDto,
    @AddUpdatedByIdToBody()
    @Body()
    body: UpdateBookDto,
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

  @Get(':id/same-author')
  async getSameAuthorBooks(@Param() param: IdDto, @Query() page: PaginationSpecificationDto) {
    return this.service.getBooksBySameAuthor(param.id, page);
  }
}

@ApiTags('Book')
@Controller('book')
@SkipAuth()
@ApiExtraModels(...EXTRA_MODELS)
export class BookPublicController {
  constructor(private readonly service: BooksService) { }

  @Get()
  @ApiListOperation()
  @ApiPaginatedResponse(BooksEntity)
  async list(@Query() query: ListBookQueryDto) {
    return this.service.listWithPage(query);
  }
}
