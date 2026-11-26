import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("projects", (table) => {
    table.string("thumbnail_url", 500);
    table.string("video_url", 500);
    table.string("video_type", 20).defaultTo("youtube");
    table.boolean("featured").notNullable().defaultTo(false);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("projects", (table) => {
    table.dropColumn("thumbnail_url");
    table.dropColumn("video_url");
    table.dropColumn("video_type");
    table.dropColumn("featured");
  });
}