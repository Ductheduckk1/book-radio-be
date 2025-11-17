import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseFilters,
  UseInterceptors,
} from '@nestjs/common';
import { ApiConsumes, ApiExtraModels } from '@nestjs/swagger';
import { In } from 'typeorm';
import { FileInterceptor } from '@nestjs/platform-express';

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
import { MulterErrorFilter } from '@base/middleware';
import { fileFilter, UPLOAD_ALL_EXTNAME } from '@base/util/multer.helper';

import { AttachmentService } from '@modules/attachments/services/attachment.service';
import {
  CreateAttachmentDto,
  EXTRA_MODELS,
  ListAttachmentQueryDto,
  UpdateAttachmentDto,
} from '@modules/attachments/dtos/attachment.dto';
import { AttachmentEntity } from '@modules/attachments/entities/attachment.entity';
import { User, UserAuth } from '@modules/auth';

@ApiTagsAndBearer('Attachment')
@Controller('attachments')
@ApiExtraModels(...EXTRA_MODELS)
export class AttachmentController {
  constructor(private readonly service: AttachmentService) {}

  @Get()
  @ApiListOperation()
  @ApiPaginatedResponse(AttachmentEntity)
  async list(@Query() query: ListAttachmentQueryDto) {
    return this.service.listWithPage(query);
  }

  @Get(':id')
  @ApiRetrieveOperation()
  async retrieve(@Param() param: IdDto) {
    return this.service.getOneBy({ id: param.id });
  }

  @Post()
  @UseFilters(MulterErrorFilter)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      fileFilter: fileFilter(UPLOAD_ALL_EXTNAME),
    }),
  )
  @ApiCreateOperation()
  async create(
    @AddCreatedByIdToBody()
    @Body()
    body: CreateAttachmentDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.service.create(body, { extraData: { file } });
  }

  @Patch(':id')
  @ApiUpdateOperation()
  async update(
    @Param() param: IdDto,
    @AddUpdatedByIdToBody()
    @Body()
    body: UpdateAttachmentDto,
  ) {
    return this.service.updateById(param.id, body);
  }

  @Delete('bulk-delete')
  @ApiBulkDeleteOperation()
  async bulkDelete(@UserAuth() user: User, @Body() data: IdsDto) {
    return await this.service.softDeleteBy({ id: In(data.ids) }, user.id);
  }
}
