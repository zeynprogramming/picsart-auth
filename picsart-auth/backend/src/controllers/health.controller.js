const { pool } = require("../config/database");

// GET /api/health. Ստուգում է և սերվերը, և բազայի կապը
async function getHealth(req, res) {
    try {
        await pool.query("SELECT 1");
        res.status(200).json({ status: "ok", database: "up" });
    } catch (err) {
        console.error(err);
        res.status(503).json({ status: "error", database: "down" });
    }
}

module.exports = { getHealth };
