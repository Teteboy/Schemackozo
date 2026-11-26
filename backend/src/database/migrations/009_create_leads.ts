import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("leads", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("name", 255).notNullable();
    table.string("email", 255).notNullable();
    table.string("phone", 50);
    table.string("company", 255);
    table.string("service_interest", 255);
    table.text("message");
    table.string("budget", 50);
    table.enum("status", ["new", "contacted", "proposal", "won", "lost"]).notNullable().defaultTo("new");
    table.uuid("assigned_to").references("id").inTable("users").onDelete("SET NULL");
    table.uuid("converted_client_id").references("id").inTable("clients").onDelete("SET NULL");
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());

    table.index("status");
    table.index("assigned_to");
    table.index("email");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("leads");
}

