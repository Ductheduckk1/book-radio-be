import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';

import { PaginationSpecificationDto } from '@base/api/dtos';
import { PaginatedResult1 } from '@base/api';

import { BooksEntity } from '@modules/books/entities/books.entity';

import { ReviewEntity } from '../entities/review.entity';
import { CreateReviewDto } from '../dtos/create.review.dto';
import { ReviewResponseDto } from '../dtos/review.response.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(ReviewEntity)
    private readonly repo: Repository<ReviewEntity>,
    @InjectRepository(BooksEntity)
    private readonly booksRepo: Repository<BooksEntity>,
  ) {}

  async upsertForUser(
    createdById: number,
    bookId: number,
    dto: CreateReviewDto,
  ): Promise<ReviewResponseDto> {
    console.log({ createdById, bookId, dto });
    // Upsert by unique (userId, bookId)
    let review = await this.repo.findOne({ where: { createdById, bookId } });
    if (!review) {
      review = this.repo.create({ bookId, ...dto, createdById });
    } else {
      review.rating = dto.rating;
      review.comment = dto.comment;
    }
    const saved = await this.repo.save(review);
    // await this.recomputeBookRating(bookId);
    return plainToInstance(ReviewResponseDto, saved);
  }

  async listForBook(bookId: number, { pageNumber = 1, pageSize = 10 }: PaginationSpecificationDto) {
    const [items, totalItems] = await this.repo.findAndCount({
      where: { bookId },
      relations: { createdBy: true },
      order: { createdAt: 'DESC' },
      skip: (pageNumber - 1) * pageSize,
      take: pageSize,
    });

    const agg = await this.repo
      .createQueryBuilder('r')
      .select('AVG(r.rating)', 'avg')
      .addSelect('COUNT(1)', 'count')
      .where('r.bookId = :bookId', { bookId })
      .getRawOne<{ avg: string; count: string }>();

    return new PaginatedResult1(
      {
        averageRating: agg?.avg ? Number(agg.avg) : 0,
        totalReviews: agg?.count ? Number(agg.count) : 0,
        reviews: plainToInstance(ReviewResponseDto, items),
      },
      { pageNumber, pageSize },
      { totalItems },
    );
  }

  async findMine(createdById: number, bookId: number) {
    const review = await this.repo.findOne({
      where: { createdById, bookId },
      relations: { createdBy: true },
    });
    return review
      ? plainToInstance(ReviewResponseDto, review, { excludeExtraneousValues: true })
      : null;
  }

  async remove(createdById: number, bookId: number, reviewId: number) {
    const review = await this.repo.findOne({ where: { id: reviewId, createdById, bookId } });
    if (!review) throw new NotFoundException('Review not found');
    await this.repo.remove(review);
    return { ok: true };
  }
}
