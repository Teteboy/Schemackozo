import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("ticket_replies", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("ticket_id").notNullable().references("id").inTable("tickets").onDelete("CASCADE");
    table.uuid("author_id").references("id").inTable("users").onDelete("SET NULL");
    table.string("author_name", 255).notNullable();
    table.string("author_role", 100).notNullable();
    table.text("message").notNullable();
    table.boolean("is_internal").notNullable().defaultTo(false);
    table.timestamp("created_at").defaultTo(knex.fn.now());

    table.index("ticket_id");
    table.index("created_at");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("ticket_replies");
}

