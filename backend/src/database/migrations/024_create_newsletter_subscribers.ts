import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("newsletter_subscribers", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("email", 255).notNullable().unique();
    table.string("lang", 5).notNullable().defaultTo("fr");
    table.timestamp("subscribed_at").defaultTo(knex.fn.now());
    table.timestamp("unsubscribed_at");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("newsletter_subscribers");
}
