import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("invoice_items", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("invoice_id").notNullable().references("id").inTable("invoices").onDelete("CASCADE");
    table.string("label", 255).notNullable();
    table.text("description");
    table.integer("quantity").notNullable().defaultTo(1);
    table.integer("unit_amount").notNullable().defaultTo(0);
    table.integer("amount").notNullable().defaultTo(0);
    table.timestamp("created_at").defaultTo(knex.fn.now());

    table.index("invoice_id");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("invoice_items");
}

