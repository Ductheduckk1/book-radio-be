import {
  AbilityBuilder,
  createMongoAbility,
  ExtractSubjectType,
  InferSubjects,
} from '@casl/ability';
import { MongoAbility } from '@casl/ability/dist/types/Ability';
import { CanParameters } from '@casl/ability/dist/types/types';
import _ from 'lodash';
import { AbilityOptionsOf } from '@casl/ability/dist/types/PureAbility';
import { isInstance } from 'class-validator';

import * as HttpExc from '@base/api/exception';

import { UserEntity } from '@modules/users/entities/user.entity';
import { User } from '@modules/auth';

export enum Action {
  Manage = 'manage',
  Create = 'create',
  Read = 'read',
  Update = 'update',
  Delete = 'delete',
}

type Subjects = InferSubjects<typeof UserEntity> | 'all';

export type AppAbility = MongoAbility<[Action, Subjects]>;

export class CaslAbilityFactory {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  createForUser(user: User) {
    // eslint-disable-next-line @typescript-eslint/unbound-method
    const { build } = this.newAbilityBuilder();
    return this.buildPolicy(build);
  }

  protected newAbilityBuilder(): AbilityBuilder<AppAbility> {
    return new AbilityBuilder<AppAbility>(createMongoAbility);
  }

  protected buildPolicy(build: (options?: AbilityOptionsOf<AppAbility>) => any): AppAbility {
    return build({
      detectSubjectType: (item) => item.constructor as ExtractSubjectType<Subjects>,
    });
  }

  private getPolicy(userOrPolicy: AppAbility | User): AppAbility {
    const isUser = isInstance(userOrPolicy, UserEntity);
    return isUser ? this.createForUser(userOrPolicy as User) : (userOrPolicy as AppAbility);
  }

  assertAbility(userOrPolicy: AppAbility | User, ...[action, subject, field]: CanParameters<any>) {
    const policy = this.getPolicy(userOrPolicy);
    if (!this.hasAbility(userOrPolicy, action, subject, field)) {
      this.throwForbidden(policy, action, subject, field);
    }
  }

  hasAbility(userOrPolicy: AppAbility | User, ...[action, subject, field]: CanParameters<any>) {
    const policy = this.getPolicy(userOrPolicy);
    const can = policy.can(action, subject, field);
    const cannot = policy.cannot(action, subject, field);
    return can;
    // return can && cannot;
  }

  throwForbidden(policy: AppAbility, ...[action, subject, field]: CanParameters<any>) {
    const subjectType = policy.detectSubjectType(subject);
    const subjectName = _.snakeCase(_.get(subjectType, 'name')).toUpperCase();
    throw new HttpExc.Forbidden({
      errorCode: 'POLICY.CANNOT_EXECUTE_ACTION',
      message: `CANNOT_${action.toUpperCase()}_ON_${subjectName}`,
      data: {
        action,
        subjectName,
        field,
      },
    });
  }
}
