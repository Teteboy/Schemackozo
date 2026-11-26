import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex("projects").whereNull("featured").update({ featured: false });
}

export async function down(knex: Knex): Promise<void> {
  // No down migration needed
}