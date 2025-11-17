import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiHideProperty, ApiProperty, IntersectionType } from '@nestjs/swagger';

import { CreateUserIdHideDto, factorySpecificationQueryDto, FileBodyDto } from '@base/api/dtos';
import { IsIntPositive, TransformInt, Trim } from '@base/validators';
import { enumProperty, PartialOmitType } from '@base/swagger';

import {
  AttachmentDriver,
  AttachmentRelatedType,
} from '@modules/attachments/enums/attachment.enum';

const SEARCH_VALID = ['displayName'];
const SORT_VALID = ['id', 'displayName', 'createdAt', 'updatedAt'];

export class AttachmentDto extends CreateUserIdHideDto {
  @IsString()
  @IsOptional()
  @Trim()
  displayName?: string;

  @ApiHideProperty()
  @IsOptional()
  originalName?: string;

  @ApiHideProperty()
  @IsOptional()
  mimeType?: string;

  @ApiHideProperty()
  @IsOptional()
  extension?: string;

  @ApiHideProperty()
  @IsOptional()
  size?: number;

  @ApiHideProperty()
  @IsOptional()
  destination?: string;

  @ApiHideProperty()
  @IsOptional()
  path?: string;

  @ApiHideProperty()
  @IsOptional()
  driver?: AttachmentDriver;

  @IsIntPositive()
  @IsOptional()
  @TransformInt()
  relatedId?: number;

  @ApiProperty(enumProperty({ enum: AttachmentRelatedType }))
  @IsEnum(AttachmentRelatedType)
  @IsNotEmpty()
  @TransformInt()
  relatedType: AttachmentRelatedType;
}

export class CreateAttachmentDto extends IntersectionType(AttachmentDto, FileBodyDto) {}

export class UpdateAttachmentDto extends PartialOmitType(AttachmentDto, ['createdById']) {}

export class FilterAttachmentDto {}

export class ListAttachmentQueryDto extends factorySpecificationQueryDto<FilterAttachmentDto>({
  searchFields: SEARCH_VALID,
  sortFields: SORT_VALID,
  filterCls: FilterAttachmentDto,
}) {}

export const EXTRA_MODELS = [FilterAttachmentDto, ListAttachmentQueryDto];
