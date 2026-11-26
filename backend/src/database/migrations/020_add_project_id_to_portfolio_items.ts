import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("portfolio_items", (table) => {
    table.uuid("project_id").nullable().references("id").inTable("projects").onDelete("SET NULL");
    table.index("project_id");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("portfolio_items", (table) => {
    table.dropColumn("project_id");
  });
}
