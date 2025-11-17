import { IsDateString, IsOptional, Length } from 'class-validator';
import { ApiHideProperty, ApiPropertyOptional, IntersectionType } from '@nestjs/swagger';

export class CreateUserIdHideDto {
  @ApiHideProperty()
  @IsOptional()
  id?: number;

  @ApiHideProperty()
  @IsOptional()
  createdById?: number;

  @ApiHideProperty()
  @IsOptional()
  updatedById?: number;
}

export class UserIdHideDto {
  @ApiHideProperty()
  @IsOptional()
  userId?: number;
}

export class CreatedAtHideDto {
  @ApiPropertyOptional({ example: '2023-12-31T23:59:59Z' })
  @IsOptional()
  @IsDateString()
  @Length(11)
  createdAt?: string;
}

export class FilterCreatedAtHideDto extends CreatedAtHideDto {
  @ApiPropertyOptional()
  @IsOptional()
  createdAt_range?: string[];
}

export class CommonHideDto extends IntersectionType(CreateUserIdHideDto, UserIdHideDto) {}
