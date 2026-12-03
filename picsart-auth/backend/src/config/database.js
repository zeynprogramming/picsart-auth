const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");
const env = require("./env");

// Աջակցում է և DATABASE_URL-ին, և առանձին DB_* փոփոխականներին
const pool = new Pool(
    env.db.connectionString
        ? { connectionString: env.db.connectionString }
        : {
              host: env.db.host,
              port: env.db.port,
              database: env.db.database,
              user: env.db.user,
              password: env.db.password
          }
);

// Առանց այս handler-ի՝ անգործուն կապի սխալը կարող է վայր գցել ամբողջ պրոցեսը
pool.on("error", (err) => {
    console.error("Unexpected database error:", err.message);
});

const SCHEMA_PATH = path.join(__dirname, "..", "..", "..", "db", "init.sql");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Սպասում է մինչև բազան պատրաստ լինի, ապա ստեղծում է աղյուսակները (db/init.sql)
async function initDb(retries = 30, delayMs = 2000) {
    const sql = fs.readFileSync(SCHEMA_PATH, "utf8");

    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            await pool.query(sql);
            console.log("Database ready (schema applied)");
            return;
        } catch (err) {
            console.log(
                `Waiting for database (${attempt}/${retries}): ${err.message}`
            );

            if (attempt === retries) {
                throw err;
            }

            await sleep(delayMs);
        }
    }
}

module.exports = { pool, initDb };
