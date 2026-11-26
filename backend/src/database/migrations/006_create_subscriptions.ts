import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("subscriptions", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("client_id").notNullable().references("id").inTable("clients").onDelete("CASCADE");
    table.string("stripe_subscription_id", 255);
    table.string("stripe_customer_id", 255);
    table.string("plan", 50).notNullable().defaultTo("starter");
    table.enum("status", ["active", "cancelled", "past_due", "trialing"]).notNullable().defaultTo("active");
    table.enum("billing_cycle", ["monthly", "annual"]).notNullable().defaultTo("monthly");
    table.integer("amount").notNullable().defaultTo(0);
    table.timestamp("current_period_start");
    table.timestamp("current_period_end");
    table.timestamp("cancel_at");
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());

    table.index("client_id");
    table.index("stripe_subscription_id");
    table.index("status");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("subscriptions");
}

