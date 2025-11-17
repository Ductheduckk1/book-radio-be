import { ApiProperty } from '@nestjs/swagger';

import { User } from '@modules/auth';

export class ReviewResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  createdById: number;

  @ApiProperty()
  rating: number;

  @ApiProperty({ required: false, nullable: true })
  comment?: string | null;

  @ApiProperty({ type: () => User })
  createdBy: User;
}
