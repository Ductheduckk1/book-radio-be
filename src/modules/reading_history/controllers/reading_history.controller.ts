import { Body, Controller, Param, Post, Req } from '@nestjs/common';

import { ApiTagsAndBearer } from '@base/swagger';

import { ReadingHistoryService } from '../services/reading_history.service';
import { CreateReadingProgressDto } from '@modules/reading_progress/dtos/reading_progress.dto';

@ApiTagsAndBearer('ReadingHistory')
@Controller('reading')
export class ReadingHistoryController {
  constructor(private readonly service: ReadingHistoryService) {}

  @Post()
  async addRead(
    @Body()
    body: CreateReadingProgressDto,
    @Req() req,
  ) {
    return this.service.addRead(req.user.id, body);
  }
}
