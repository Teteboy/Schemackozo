import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // Add author_job_title to project_updates
  await knex.schema.alterTable("project_updates", (table) => {
    table.string("author_job_title", 100);
  });

  // Add author_job_title to ticket_replies
  await knex.schema.alterTable("ticket_replies", (table) => {
    table.string("author_job_title", 100);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("project_updates", (table) => {
    table.dropColumn("author_job_title");
  });

  await knex.schema.alterTable("ticket_replies", (table) => {
    table.dropColumn("author_job_title");
  });
}
