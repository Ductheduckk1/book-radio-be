import { Body, Controller, Param, Post, Req } from '@nestjs/common';

import { ApiTagsAndBearer } from '@base/swagger';

import { ReadingProgressService } from '../services/reading_progress.service';
import { CreateReadingProgressDto } from '../dtos/reading_progress.dto';

@ApiTagsAndBearer('ReadingProgress')
@Controller('reading-progress')
export class ReadingProgressController {
  constructor(private readonly service: ReadingProgressService) {}

}
