/* eslint-disable @typescript-eslint/typedef,@typescript-eslint/no-unused-vars */
import { QueryRunner, Logger as OrmLogger } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { configure, getLogger, Appender, Layout, Logger as FourLogger, LoggingEvent } from 'log4js';

import { QueryDbError } from '@base/db/pg/db.constant';

import { config } from '@config';

export interface Logger extends FourLogger {
  warnError: (error: any) => void;
}

const layouts: Record<string, Layout> = {
  console: {
    type: 'pattern',
    pattern: '%-6p %d %20.20f{2}:%-4.-4l| %[%.6000m (%c)%]',
  },
  dateFile: {
    type: 'pattern',
    pattern: '%-6p %d %20.20f{2}:%-4.-4l| %m (%c)',
  },
  access: {
    type: 'pattern',
    pattern: 'ACCESS %d %23.23x{remoteAddr}  | %x{access} (%c)',
    tokens: {
      remoteAddr: function (logEvent: LoggingEvent) {
        let remoteAddr = logEvent.data.toString().split(' ', 1).pop();
        remoteAddr = remoteAddr.replace(/^.*:/, '');
        remoteAddr = remoteAddr === '1' ? '127.0.0.1' : remoteAddr;
        return remoteAddr;
      },
      access: function (logEvent: LoggingEvent) {
        const [, ...data] = logEvent.data.toString().split(' ');
        data.pop();
        return data.join(' ');
      },
    },
  },
};

const appenders: Record<string, Appender> = {
  console: {
    type: 'console',
    layout: layouts.console,
  },
  dateFile: {
    type: 'dateFile',
    filename: 'logs/out.log',
    pattern: '-yyyy-MM-dd',
    layout: layouts.dateFile,
  },
  access: {
    type: 'console',
    layout: layouts.access,
  },
  accessFile: {
    type: 'dateFile',
    filename: 'logs/out.log',
    pattern: '-yyyy-MM-dd',
    layout: layouts.access,
  },
};

class DbLogger implements OrmLogger {
  constructor(private logger: FourLogger) {}

  logQuery(query: string, parameters?: any[], queryRunner?: QueryRunner): any {
    this.logger.debug(
      `query=${query}` + (parameters ? ` parameters=${JSON.stringify(parameters)}` : ''),
    );
  }

  logQueryError(
    error: Error & { code: string },
    query: string,
    parameters?: any[],
    queryRunner?: QueryRunner,
  ): any {
    this.logger.debug(error);
    const errorMessage = error.message ? error.message : error;
    if (Object.values(QueryDbError).includes(error?.code)) return this.logger.warn(errorMessage);

    this.logger.error(errorMessage);
    this.logger.error(`query=${query} parameters=${JSON.stringify(parameters)}`);
  }

  logQuerySlow(time: number, query: string, parameters?: any[], queryRunner?: QueryRunner): any {
    this.logger.warn(`time=${time} query=${query} parameters=${JSON.stringify(parameters)}`);
  }

  logSchemaBuild(message: string, queryRunner?: QueryRunner): any {}

  logMigration(message: string, queryRunner?: QueryRunner): any {}

  log(level: 'log' | 'info' | 'warn', message: any, queryRunner?: QueryRunner): any {
    this.logger[level](message);
  }
}

@Injectable()
export class LoggingService {
  constructor() {
    const level = config.DEBUG ? 'debug' : 'info';

    configure({
      pm2: true,
      disableClustering: true,
      appenders: appenders,
      categories: {
        default: {
          appenders: ['console', 'dateFile'],
          level: level,
          enableCallStack: true,
        },
        access: {
          appenders: ['access', 'accessFile'],
          level: 'info',
          enableCallStack: true,
        },
      },
    });
  }

  getLogger(category?: string): Logger {
    const logger = getLogger(category);
    return Object.assign(logger, {
      warnError: (error: any) => {
        const msg =
          error?.response?.data?.error || error?.response?.data || error?.response || error;
        logger.warn(msg);
      },
    });
  }

  private _access = () => {
    const logger = this.getLogger('access');
    return {
      write: logger.info.bind(logger),
    };
  };

  logger = {
    default: getLogger('default'),
    access: this._access(),
    thirdParty: getLogger('thirdParty'),
  };

  tryErrorMsg(error: any) {
    return error?.response?.data?.error || error?.response?.data || error?.response || error;
  }

  getDbLogger(category: string) {
    return new DbLogger(this.getLogger(category));
  }
}
