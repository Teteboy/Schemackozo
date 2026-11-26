import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("portfolio_items", (table) => {
    table.string("title", 255).nullable().alter();
    table.string("category", 100).nullable().alter();
    table.text("description").nullable().alter();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("portfolio_items", (table) => {
    table.string("title", 255).notNullable().alter();
    table.string("category", 100).notNullable().alter();
    table.text("description").notNullable().alter();
  });
}
