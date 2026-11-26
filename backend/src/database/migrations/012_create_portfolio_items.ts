import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("portfolio_items", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("title", 255).notNullable();
    table.string("category", 100).notNullable();
    table.text("description").notNullable();
    table.string("thumbnail_url", 500);
    table.string("video_url", 500);
    table.string("video_type", 20).defaultTo("youtube");
    table.jsonb("tech_stack").defaultTo("[]");
    table.boolean("featured").notNullable().defaultTo(false);
    table.string("year", 10);
    table.string("client_name", 255);
    table.string("duration", 50);
    table.string("team_size", 50);
    table.text("overview");
    table.text("challenge");
    table.text("solution");
    table.jsonb("results").defaultTo("[]");
    table.jsonb("gallery").defaultTo("[]");
    table.jsonb("tech_breakdown").defaultTo("[]");
    table.string("live_url", 500);
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());

    table.index("category");
    table.index("featured");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("portfolio_items");
}

