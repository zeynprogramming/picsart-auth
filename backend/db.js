const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

// Աջակցում է և DATABASE_URL-ին, և առանձին DB_* փոփոխականներին
const pool = process.env.DATABASE_URL
    ? new Pool({ connectionString: process.env.DATABASE_URL })
    : new Pool({
          host: process.env.DB_HOST || "localhost",
          port: Number(process.env.DB_PORT) || 5432,
          database: process.env.DB_NAME || "picsart_auth",
          user: process.env.DB_USER || "picsart_user",
          password: process.env.DB_PASSWORD
      });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Սպասում է մինչև բազան պատրաստ լինի, ապա ստեղծում է աղյուսակները (db/init.sql)
async function initDb(retries = 30, delayMs = 2000) {
    const sqlPath = path.join(__dirname, "..", "db", "init.sql");
    const sql = fs.readFileSync(sqlPath, "utf8");

    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            await pool.query(sql);
            console.log("Database ready (schema applied)");
            return;
        } catch (err) {
            console.log(
                `Waiting for database (${attempt}/${retries}): ${err.message}`
            );
            if (attempt === retries) throw err;
            await sleep(delayMs);
        }
    }
}

module.exports = pool;
module.exports.initDb = initDb;
