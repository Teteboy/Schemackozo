import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("projects", (table) => {
    table.jsonb("collaborators").defaultTo("[]");
  });

  await knex.schema.alterTable("portfolio_items", (table) => {
    table.jsonb("collaborators").defaultTo("[]");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("projects", (table) => {
    table.dropColumn("collaborators");
  });

  await knex.schema.alterTable("portfolio_items", (table) => {
    table.dropColumn("collaborators");
  });
}