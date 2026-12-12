import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("risk_assessments", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("sector", 50).notNullable();
    table.string("org_size", 50);
    table.string("country", 80);
    table.jsonb("answers").notNullable();
    table.jsonb("result").notNullable();
    table.integer("global_score").notNullable();
    table.string("contact_name", 255);
    table.string("contact_email", 255);
    table.string("organization", 255);
    table.boolean("consent").notNullable().defaultTo(false);
    table.uuid("lead_id").references("id").inTable("leads").onDelete("SET NULL");
    table.timestamp("created_at").defaultTo(knex.fn.now());

    table.index("sector");
    table.index("created_at");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("risk_assessments");
}
