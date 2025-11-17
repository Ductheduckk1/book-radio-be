import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
} from '@nestjs/common';

import { ApiTagsAndBearer } from '@base/swagger';
import { PaginationSpecificationDto } from '@base/api/dtos';

import { ReviewsService } from '../services/reviews.service';
import { CreateReviewDto } from '../dtos/create.review.dto';

@ApiTagsAndBearer('Reviews')
@Controller('books/:bookId/reviews')
export class ReviewsController {
  constructor(private readonly service: ReviewsService) {}

  @Post()
  async upsert(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Body() dto: CreateReviewDto,
    @Req() req: any,
  ) {
    return this.service.upsertForUser(req.user.id, bookId, dto);
  }

  @Get()
  async list(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Query() query: PaginationSpecificationDto,
  ) {
    return this.service.listForBook(bookId, query);
  }

  // Get my review
  @Get('me')
  async myReview(@Param('bookId', ParseIntPipe) bookId: number, @Req() req: any) {
    return this.service.findMine(req.user.id, bookId);
  }

  // Delete my review
  @Delete(':reviewId')
  async remove(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Param('reviewId', ParseIntPipe) reviewId: number,
    @Req() req: any,
  ) {
    return this.service.remove(req.user.id, bookId, reviewId);
  }
}
