import type { Knex } from "knex";

const id = (t: Knex.CreateTableBuilder, k: Knex) => t.uuid("id").primary().defaultTo(k.raw("gen_random_uuid()"));
const ref = (t: Knex.CreateTableBuilder, col: string, table: string, onDelete: "CASCADE" | "SET NULL", notNull = false) => {
  const c = t.uuid(col).references("id").inTable(table).onDelete(onDelete);
  if (notNull) c.notNullable();
};

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("os_channels", (t) => {
    id(t, knex);
    t.string("name", 80).notNullable().unique();
    t.string("description", 255);
    t.enum("type", ["public", "private", "announcement", "dm"]).notNullable().defaultTo("public");
    ref(t, "created_by", "users", "SET NULL");
    t.timestamp("created_at").defaultTo(knex.fn.now());
  });

  await knex.schema.createTable("os_channel_members", (t) => {
    ref(t, "channel_id", "os_channels", "CASCADE", true);
    ref(t, "user_id", "users", "CASCADE", true);
    t.timestamp("last_read_at").defaultTo(knex.fn.now());
    t.primary(["channel_id", "user_id"]);
  });

  await knex.schema.createTable("os_messages", (t) => {
    id(t, knex);
    ref(t, "channel_id", "os_channels", "CASCADE", true);
    ref(t, "author_id", "users", "SET NULL");
    t.text("body").notNullable();
    t.timestamp("created_at").defaultTo(knex.fn.now());
    t.timestamp("edited_at");
    t.timestamp("deleted_at");
    t.index(["channel_id", "created_at"]);
  });

  await knex.schema.createTable("os_tasks", (t) => {
    id(t, knex);
    ref(t, "project_id", "projects", "SET NULL");
    t.string("title", 255).notNullable();
    t.text("description");
    t.enum("status", ["backlog", "todo", "in_progress", "review", "done"]).notNullable().defaultTo("todo");
    t.enum("priority", ["low", "medium", "high", "urgent"]).notNullable().defaultTo("medium");
    ref(t, "assignee_id", "users", "SET NULL");
    ref(t, "reporter_id", "users", "SET NULL");
    t.date("due_date");
    t.specificType("labels", "text[]").defaultTo("{}");
    t.integer("estimate_minutes");
    t.integer("position").notNullable().defaultTo(0);
    t.timestamp("completed_at");
    t.timestamp("created_at").defaultTo(knex.fn.now());
    t.timestamp("updated_at").defaultTo(knex.fn.now());
    t.index("project_id");
    t.index("assignee_id");
    t.index("status");
  });

  await knex.schema.createTable("os_task_comments", (t) => {
    id(t, knex);
    ref(t, "task_id", "os_tasks", "CASCADE", true);
    ref(t, "author_id", "users", "SET NULL");
    t.text("body").notNullable();
    t.timestamp("created_at").defaultTo(knex.fn.now());
    t.index("task_id");
  });

  await knex.schema.createTable("os_time_entries", (t) => {
    id(t, knex);
    ref(t, "user_id", "users", "CASCADE", true);
    ref(t, "task_id", "os_tasks", "SET NULL");
    ref(t, "project_id", "projects", "SET NULL");
    t.date("date").notNullable();
    t.integer("minutes").notNullable();
    t.string("note", 500);
    t.boolean("billable").notNullable().defaultTo(true);
    t.timestamp("created_at").defaultTo(knex.fn.now());
    t.index(["user_id", "date"]);
    t.index("project_id");
  });

  await knex.schema.createTable("os_attendance", (t) => {
    id(t, knex);
    ref(t, "user_id", "users", "CASCADE", true);
    t.date("date").notNullable();
    t.timestamp("clock_in").notNullable();
    t.timestamp("clock_out");
    t.string("note", 255);
    t.unique(["user_id", "date"]);
  });

  await knex.schema.createTable("os_leaves", (t) => {
    id(t, knex);
    ref(t, "user_id", "users", "CASCADE", true);
    t.enum("type", ["annual", "sick", "unpaid", "other"]).notNullable().defaultTo("annual");
    t.date("start_date").notNullable();
    t.date("end_date").notNullable();
    t.string("reason", 500);
    t.enum("status", ["pending", "approved", "rejected"]).notNullable().defaultTo("pending");
    ref(t, "reviewed_by", "users", "SET NULL");
    t.timestamp("reviewed_at");
    t.timestamp("created_at").defaultTo(knex.fn.now());
    t.index("user_id");
    t.index("status");
  });

  await knex.schema.createTable("os_expenses", (t) => {
    id(t, knex);
    t.string("label", 255).notNullable();
    t.string("category", 60).notNullable().defaultTo("autre");
    t.integer("amount").notNullable();
    t.date("date").notNullable();
    t.string("vendor", 255);
    t.enum("status", ["pending", "approved", "rejected", "paid"]).notNullable().defaultTo("pending");
    ref(t, "project_id", "projects", "SET NULL");
    ref(t, "submitted_by", "users", "SET NULL");
    t.string("receipt_url", 500);
    t.string("notes", 500);
    t.timestamp("created_at").defaultTo(knex.fn.now());
    t.index("status");
    t.index("date");
  });

  await knex.schema.createTable("os_services", (t) => {
    id(t, knex);
    t.string("name", 120).notNullable();
    t.string("url", 500);
    t.enum("kind", ["web", "api", "database", "server", "other"]).notNullable().defaultTo("web");
    t.enum("environment", ["production", "staging", "development"]).notNullable().defaultTo("production");
    t.enum("status", ["up", "degraded", "down", "unknown"]).notNullable().defaultTo("unknown");
    t.integer("latency_ms");
    t.timestamp("last_checked_at");
    ref(t, "owner_id", "users", "SET NULL");
    t.string("notes", 500);
    t.timestamp("created_at").defaultTo(knex.fn.now());
  });

  await knex.schema.createTable("os_service_checks", (t) => {
    id(t, knex);
    ref(t, "service_id", "os_services", "CASCADE", true);
    t.enum("status", ["up", "degraded", "down", "unknown"]).notNullable();
    t.integer("latency_ms");
    t.integer("status_code");
    t.timestamp("checked_at").defaultTo(knex.fn.now());
    t.index(["service_id", "checked_at"]);
  });

  await knex.schema.createTable("os_incidents", (t) => {
    id(t, knex);
    ref(t, "service_id", "os_services", "SET NULL");
    t.string("title", 255).notNullable();
    t.enum("severity", ["minor", "major", "critical"]).notNullable().defaultTo("minor");
    t.enum("status", ["investigating", "identified", "monitoring", "resolved"]).notNullable().defaultTo("investigating");
    t.text("summary");
    t.timestamp("started_at").defaultTo(knex.fn.now());
    t.timestamp("resolved_at");
    ref(t, "created_by", "users", "SET NULL");
  });

  await knex.schema.createTable("os_repos", (t) => {
    id(t, knex);
    t.string("name", 120).notNullable();
    t.string("url", 500).notNullable();
    ref(t, "project_id", "projects", "SET NULL");
    t.string("language", 50);
    t.string("default_branch", 80).defaultTo("main");
    t.enum("visibility", ["private", "public"]).notNullable().defaultTo("private");
    t.string("description", 500);
    t.timestamp("created_at").defaultTo(knex.fn.now());
  });

  await knex.schema.createTable("os_deployments", (t) => {
    id(t, knex);
    ref(t, "project_id", "projects", "SET NULL");
    ref(t, "repo_id", "os_repos", "SET NULL");
    t.enum("environment", ["production", "staging", "development"]).notNullable().defaultTo("production");
    t.string("version", 60);
    t.string("branch", 120);
    t.string("commit_sha", 64);
    t.enum("status", ["pending", "success", "failed", "rolled_back"]).notNullable().defaultTo("success");
    t.string("notes", 1000);
    ref(t, "deployed_by", "users", "SET NULL");
    t.timestamp("created_at").defaultTo(knex.fn.now());
    t.index("project_id");
  });

  await knex.schema.createTable("os_docs", (t) => {
    id(t, knex);
    t.string("title", 255).notNullable();
    t.string("slug", 255).notNullable().unique();
    t.enum("category", ["annonce", "procedure", "runbook", "produit", "rh"]).notNullable().defaultTo("procedure");
    t.text("body").notNullable().defaultTo("");
    t.boolean("pinned").notNullable().defaultTo(false);
    ref(t, "author_id", "users", "SET NULL");
    t.timestamp("created_at").defaultTo(knex.fn.now());
    t.timestamp("updated_at").defaultTo(knex.fn.now());
  });

  await knex.schema.createTable("os_events", (t) => {
    id(t, knex);
    t.string("title", 255).notNullable();
    t.text("description");
    t.enum("type", ["meeting", "deadline", "release", "leave", "other"]).notNullable().defaultTo("meeting");
    t.timestamp("starts_at").notNullable();
    t.timestamp("ends_at");
    t.boolean("all_day").notNullable().defaultTo(false);
    t.string("location", 255);
    t.specificType("attendees", "uuid[]").defaultTo("{}");
    ref(t, "project_id", "projects", "SET NULL");
    ref(t, "created_by", "users", "SET NULL");
    t.index("starts_at");
  });

  await knex.schema.createTable("os_notes", (t) => {
    id(t, knex);
    t.enum("entity_type", ["lead", "client", "project"]).notNullable();
    t.uuid("entity_id").notNullable();
    t.text("body").notNullable();
    ref(t, "author_id", "users", "SET NULL");
    t.timestamp("created_at").defaultTo(knex.fn.now());
    t.index(["entity_type", "entity_id"]);
  });

  await knex.schema.createTable("os_audit_logs", (t) => {
    id(t, knex);
    ref(t, "user_id", "users", "SET NULL");
    t.string("user_name", 255);
    t.string("action", 120).notNullable();
    t.string("entity_type", 60);
    t.string("entity_id", 64);
    t.jsonb("meta");
    t.string("ip", 64);
    t.timestamp("created_at").defaultTo(knex.fn.now());
    t.index("created_at");
    t.index("user_id");
  });

  await knex.schema.createTable("app_settings", (t) => {
    t.string("key", 80).primary();
    t.jsonb("value").notNullable();
    ref(t, "updated_by", "users", "SET NULL");
    t.timestamp("updated_at").defaultTo(knex.fn.now());
  });

  await knex.schema.createTable("project_files", (t) => {
    id(t, knex);
    ref(t, "project_id", "projects", "CASCADE", true);
    t.string("name", 255).notNullable();
    t.string("url", 1000).notNullable();
    t.enum("kind", ["livrable", "document", "maquette", "contrat", "autre"]).notNullable().defaultTo("livrable");
    t.boolean("visible_to_client").notNullable().defaultTo(true);
    ref(t, "uploaded_by", "users", "SET NULL");
    t.timestamp("created_at").defaultTo(knex.fn.now());
    t.index("project_id");
  });

  await knex.schema.alterTable("invoices", (t) => {
    t.string("payment_method", 60);
    t.string("payment_reference", 120);
  });

  // Canaux par défaut
  await knex("os_channels").insert([
    { name: "general", description: "Discussions de toute l'équipe", type: "public" },
    { name: "annonces", description: "Annonces officielles", type: "announcement" },
    { name: "dev", description: "Développement et revues de code", type: "public" },
    { name: "support", description: "Tickets clients et incidents", type: "public" },
  ]);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("invoices", (t) => {
    t.dropColumn("payment_method");
    t.dropColumn("payment_reference");
  });
  for (const tbl of [
    "project_files", "app_settings", "os_audit_logs", "os_notes", "os_events", "os_docs", "os_deployments", "os_repos",
    "os_incidents", "os_service_checks", "os_services", "os_expenses", "os_leaves", "os_attendance", "os_time_entries",
    "os_task_comments", "os_tasks", "os_messages", "os_channel_members", "os_channels",
  ]) await knex.schema.dropTableIfExists(tbl);
}
