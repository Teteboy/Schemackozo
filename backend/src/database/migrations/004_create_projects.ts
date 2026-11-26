import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("projects", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("client_id").notNullable().references("id").inTable("clients").onDelete("CASCADE");
    table.string("title", 255).notNullable();
    table.text("description");
    table.enum("stage", ["kickoff", "design", "development", "testing", "launch"]).notNullable().defaultTo("kickoff");
    table.enum("status", ["active", "paused", "completed", "cancelled"]).notNullable().defaultTo("active");
    table.integer("progress").notNullable().defaultTo(0);
    table.string("budget", 50);
    table.string("spent", 50);
    table.string("start_date");
    table.string("due_date");
    table.specificType("tech_stack", "text[]").defaultTo("{}");
    table.specificType("team", "text[]").defaultTo("{}");
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
    table.timestamp("deleted_at");

    table.index("client_id");
    table.index("status");
    table.index("stage");
    table.index("deleted_at");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("projects");
}

