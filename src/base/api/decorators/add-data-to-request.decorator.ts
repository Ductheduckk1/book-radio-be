import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import _ from 'lodash';

export interface IAddDataToRequestArgs {
  data?: any;
  paramSource?: string;
  paramDest?: string;
  injectDataTo?: string;
}

function modifyRequest(req: Record<string, any>, args: IAddDataToRequestArgs) {
  const { data, paramDest, injectDataTo = 'body' } = args;

  const setValue = data;
  const setKey = paramDest ? paramDest : 'data';

  _.set(req[injectDataTo], setKey, setValue);
  return req[injectDataTo];
}

export const AddDataToBody = createParamDecorator(
  (args: IAddDataToRequestArgs, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    return modifyRequest(req, args);
  },
);

export const AddDataToParam = createParamDecorator(
  (args: IAddDataToRequestArgs, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    args.injectDataTo = 'params';
    return modifyRequest(req, args);
  },
);

export const AddDataToQuery = createParamDecorator(
  (args: IAddDataToRequestArgs, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    args.injectDataTo = 'query';
    return modifyRequest(req, args);
  },
);
