const env = require("./src/config/env");
const app = require("./src/app");
const { pool, initDb } = require("./src/config/database");

async function start() {
    try {
        await initDb();
    } catch (err) {
        console.error("Cannot initialize database:", err.message);
        process.exit(1);
    }

    const server = app.listen(env.port, () => {
        console.log(`Server is running on http://localhost:${env.port}`);
    });

    // Ճիշտ կանգնեցում (docker stop / Ctrl+C)
    const shutdown = (signal) => {
        console.log(`${signal} received, shutting down`);

        server.close(async () => {
            await pool.end();
            process.exit(0);
        });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
}

start();
