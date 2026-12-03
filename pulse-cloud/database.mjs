import mysql from "mysql2/promise";

export function connectDatabase(env = process.env) {
  if (!env.DB_NAME || !env.DB_USER) throw new Error("Set DB_NAME and DB_USER.");
  return mysql.createPool({
    host: env.DB_HOST || "127.0.0.1",
    port: Number(env.DB_PORT || 3306),
    database: env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD || "",
    timezone: "Z",
    charset: "utf8mb4",
    connectTimeout: 7000,
    connectionLimit: 8,
    queueLimit: 24,
    maxPreparedStatements: 96,
  });
}
