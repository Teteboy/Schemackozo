import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("notifications", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("user_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
    table.string("type", 50).notNullable();
    table.string("title", 255).notNullable();
    table.text("message").notNullable();
    table.string("entity_type", 50);
    table.uuid("entity_id");
    table.boolean("read").notNullable().defaultTo(false);
    table.timestamp("created_at").defaultTo(knex.fn.now());

    table.index("user_id");
    table.index("read");
    table.index("created_at");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("notifications");
}

