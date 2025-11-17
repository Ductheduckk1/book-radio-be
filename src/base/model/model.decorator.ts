import { applyDecorators } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { Column, ColumnOptions } from 'typeorm';

import { enumProperty } from '@base/swagger';

export const EnumColumn = ({ enum: enumDest, ...options }: ColumnOptions) =>
  applyDecorators(ApiProperty(enumProperty({ enum: enumDest })), Column(options));
