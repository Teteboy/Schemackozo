import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("tickets", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("client_id").notNullable().references("id").inTable("clients").onDelete("CASCADE");
    table.uuid("project_id").references("id").inTable("projects").onDelete("SET NULL");
    table.string("subject", 255).notNullable();
    table.text("message").notNullable();
    table.enum("status", ["open", "in_progress", "resolved", "closed"]).notNullable().defaultTo("open");
    table.enum("priority", ["low", "medium", "high", "urgent"]).notNullable().defaultTo("medium");
    table.uuid("assigned_to").references("id").inTable("users").onDelete("SET NULL");
    table.timestamp("resolved_at");
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());

    table.index("client_id");
    table.index("project_id");
    table.index("status");
    table.index("priority");
    table.index("assigned_to");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("tickets");
}

