import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule, TypeOrmModuleAsyncOptions, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { addTransactionalDataSource, getDataSourceByName } from 'typeorm-transactional';
import { DataSource } from 'typeorm';
import { DataSourceOptions } from 'typeorm/data-source/DataSourceOptions';

import { LoggingService } from '@base/logging';

import { config } from '@config';
import { typeOrmOptionsGenerate } from '@ormconfig';

const typeOrmOptions: TypeOrmModuleAsyncOptions[] = [
  {
    inject: [LoggingService],
    useFactory: (loggingService: LoggingService) =>
      ({
        ...typeOrmOptionsGenerate(config),
        synchronize: true,
        cache: {
          type: 'redis',
          duration: config.CACHE_DB_TIMEOUT,
          options: {
            url: config.REDIS_URI,
            database: config.REDIS_STORAGE.DB,
          },
          ignoreErrors: true,
        },
        maxQueryExecutionTime: config.DB_MAX_QUERY_EXECUTION_TIME,
        logger: loggingService.getDbLogger('main_db'),
      } as TypeOrmModuleOptions),
    // eslint-disable-next-line @typescript-eslint/require-await
    async dataSourceFactory(options: DataSourceOptions) {
      if (!options) throw new Error('Invalid options passed');
      return getDataSourceByName('default') || addTransactionalDataSource(new DataSource(options));
    },
  },
];

const loggingService = new LoggingService();
export const appDataSource = new DataSource({
  type: config.DB_TYPE,
  host: config.DB_HOST,
  port: config.DB_PORT,
  username: config.DB_USERNAME,
  password: config.DB_PASSWORD,
  database: config.DB_DATABASE,
  logging: true,
  logger: loggingService.getDbLogger('data_source'),
});

@Module({
  imports: [...typeOrmOptions.map((options) => TypeOrmModule.forRootAsync(options))],
})
export class DatabaseModule implements OnModuleInit {
  async onModuleInit() {
    await appDataSource.initialize();
    void appDataSource.query('CREATE EXTENSION IF NOT EXISTS unaccent;');
  }
}
