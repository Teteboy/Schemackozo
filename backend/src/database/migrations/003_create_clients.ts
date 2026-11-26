import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("clients", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("user_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
    table.string("company_name", 255).notNullable();
    table.string("industry", 100);
    table.string("website", 255);
    table.string("plan", 50).notNullable().defaultTo("starter");
    table.enum("status", ["active", "paused", "inactive"]).notNullable().defaultTo("active");
    table.integer("mrr").notNullable().defaultTo(0);
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());

    table.index("user_id");
    table.index("status");
    table.index("plan");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("clients");
}

