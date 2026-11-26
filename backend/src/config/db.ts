import knex from "knex";
import config from "../../knexfile.js";
import { env } from "./env.js";

const environment = env.NODE_ENV === "production" ? "production" : "development";

const db = knex(config[environment]);

export default db;

