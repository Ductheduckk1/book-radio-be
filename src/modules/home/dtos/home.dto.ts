import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsPositive, IsString } from 'class-validator';

export class SearchHomeDto {
  @IsString()
  @IsOptional()
  query?: string;

  @IsOptional()
  @Transform(({ value }) => value && parseInt(String(value)))
  @IsPositive()
  pageSize?: number = 10;

  @IsOptional()
  @Transform(({ value }) => value && parseInt(String(value)))
  @IsPositive()
  pageNumber?: number = 1;

  @IsOptional()
  @ApiPropertyOptional({ enum: ['book', 'artist'], description: 'Search type' })
  type?: 'book' | 'artist';
}
