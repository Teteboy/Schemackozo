import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("portfolio_items", (table) => {
    table.string("user_manual_url", 500);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("portfolio_items", (table) => {
    table.dropColumn("user_manual_url");
  });
}

