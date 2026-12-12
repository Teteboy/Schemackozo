import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("project_files", (t) => {
    t.string("storage_path", 500); // fichier hébergé par le serveur (sinon : lien externe)
    t.string("mime", 120);
    t.integer("size_bytes");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("project_files", (t) => {
    t.dropColumn("storage_path");
    t.dropColumn("mime");
    t.dropColumn("size_bytes");
  });
}
