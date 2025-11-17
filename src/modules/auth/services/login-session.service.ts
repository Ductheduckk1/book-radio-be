import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';

import { LoggingService } from '@base/logging';
import { BaseCrudService } from '@base/api/services/base-crud.service';

import { LoginSessionEntity } from '@modules/users/entities/login-session.entity';

@Injectable()
export class LoginSessionService extends BaseCrudService<LoginSessionEntity> {
  constructor(
    @InjectRepository(LoginSessionEntity)
    protected readonly repository: Repository<LoginSessionEntity>,
    private readonly loggingService: LoggingService,
  ) {
    super(
      LoginSessionEntity,
      repository,
      'login_session',
      loggingService.getLogger(LoginSessionService.name),
    );
  }
}
