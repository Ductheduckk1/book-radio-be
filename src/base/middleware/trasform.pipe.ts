import { ArgumentMetadata, Injectable, ParseArrayPipe } from '@nestjs/common';
import { ParseArrayOptions } from '@nestjs/common/pipes/parse-array.pipe';
import _ from 'lodash';

interface ParseArrayUniqueOptions extends ParseArrayOptions {
  uniqueKey: string;
  isRequireUnique?: boolean;
}

@Injectable()
export class ParseArrayUniquePipe extends ParseArrayPipe {
  protected readonly options: ParseArrayUniqueOptions;

  // eslint-disable-next-line @typescript-eslint/no-useless-constructor
  constructor(options?: ParseArrayUniqueOptions) {
    super(options);
  }

  async transform(value: any, metadata: ArgumentMetadata) {
    const ret = await super.transform(value, metadata);
    const uniqueArr = _.uniqBy(ret, this.options.uniqueKey);

    if (this.options.isRequireUnique && uniqueArr.length !== ret.length) {
      throw new Error(`Duplicate value in array: ${this.options.uniqueKey}`);
    }

    return uniqueArr;
  }
}
