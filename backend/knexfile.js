export default {
  development: {
    client: 'pg',
    connection: process.env.DATABASE_URL || 'postgresql://postgres:Skelm089@localhost:5432/schemackozo',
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
    connection: process.env.DATABASE_URL,
    migrations: {
      directory: './src/database/migrations',
      tableName: 'knex_migrations'
    },
    seeds: {
      directory: './src/database/seeds'
    }
  },
  test: {
    client: 'pg',
    connection: process.env.DATABASE_URL || 'postgresql://postgres:Skelm089@localhost:5432/schemackozo',
    migrations: {
      directory: './src/database/migrations',
      tableName: 'knex_migrations'
    },
    seeds: {
      directory: './src/database/seeds'
    }
  }
};
