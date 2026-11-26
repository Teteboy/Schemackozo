// Complete Knex TS config
import path from 'path';
import type { Knex } from 'knex';
import { env } from './src/config/env.js';

const dbConfig: { [key: string]: Knex.Config } = {
  development: {
    client: 'pg',
    connection: env.DATABASE_URL,
    migrations: {
      directory: './src/database/migrations',
      tableName: 'knex_migrations'
    },
    seeds: {
      directory: './src/database/seeds'
    }
  },
  production: {
    client: 'pg',
    connection: env.DATABASE_URL,
    migrations: {
      directory: './src/database/migrations',
      tableName: 'knex_migrations'
    },
    seeds: {
      directory: './src/database/seeds'
    }
  }
};

export default dbConfig;
