import { UserAuth } from '@modules/auth/interfaces/user.class';
import { EGateEntity } from '@modules/egate/entities/egate.entity';

declare module 'express' {
  interface Request {
    user?: UserAuth;
    eGate?: EGateEntity;
  }
}
