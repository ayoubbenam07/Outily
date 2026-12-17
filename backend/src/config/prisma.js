import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { PrismaClient } from "../generated/prisma/client.js";
import { env } from "./env.js";

const cleanConnectionString = env.DATABASE_URL.replace(/^["']|["']$/g, "");

const pool = new pg.Pool({
  connectionString: cleanConnectionString,
  max: 3,
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 20000,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export default prisma;
