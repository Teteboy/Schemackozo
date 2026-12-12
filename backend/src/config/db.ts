import knex from "knex";
import config from "../../knexfile.js";
import { env } from "./env.js";

const environment = env.NODE_ENV === "production" ? "production" : "development";

const poolMax = Number(process.env.DB_POOL_MAX);
const db = knex(poolMax > 0 ? { ...config[environment], pool: { min: 1, max: poolMax } } : config[environment]);

export default db;

