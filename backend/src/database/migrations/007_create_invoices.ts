import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("invoices", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("client_id").notNullable().references("id").inTable("clients").onDelete("CASCADE");
    table.string("stripe_invoice_id", 255);
    table.string("number", 100).notNullable().unique();
    table.text("description");
    table.integer("amount").notNullable().defaultTo(0);
    table.enum("status", ["draft", "sent", "paid", "overdue"]).notNullable().defaultTo("draft");
    table.timestamp("due_date");
    table.timestamp("paid_at");
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());

    table.index("client_id");
    table.index("status");
    table.index("number");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("invoices");
}

