import { DatabaseType, DataSource } from 'typeorm';
import { DataSourceOptions } from 'typeorm/data-source/DataSourceOptions';
import * as dotenv from 'dotenv';

import { config } from '@config';

dotenv.config();
const configuration = {
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
};

const dataSourceOptions = {
  type: 'postgres' as DatabaseType,
  host: configuration.host,
  port: configuration.port,
  username: configuration.username,
  password: configuration.password,
  database: configuration.database,
  entities: [],
  charset: 'utf8mb4',
  logging: true,
  migrations:
    config.NODE_ENV === 'prod'
      ? ['dist/migrations/production/*{.ts,.js}']
      : ['dist/migrations/development/*{.ts,.js}'],
  autoLoadEntities: true,
} as DataSourceOptions;

export const AppDataSource = new DataSource(dataSourceOptions);
