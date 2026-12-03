const { pool } = require("../config/database");

// Բոլոր SQL հարցումները մեկ տեղում են։ Աղյուսակը՝ students, սյուները՝ db/init.sql-ի համաձայն։
// Գաղտնաբառը երբեք չի ընդգրկվում "public" սյուների մեջ։
const PUBLIC_COLUMNS = "id, full_name, email, created_at";

async function findById(id) {
    const { rows } = await pool.query(
        `SELECT ${PUBLIC_COLUMNS} FROM students WHERE id = $1`,
        [id]
    );

    return rows[0] || null;
}

async function findByEmailWithPassword(email) {
    const { rows } = await pool.query(
        "SELECT id, full_name, email, password FROM students WHERE email = $1",
        [email]
    );

    return rows[0] || null;
}

async function findPasswordHashById(id) {
    const { rows } = await pool.query(
        "SELECT password FROM students WHERE id = $1",
        [id]
    );

    return rows[0] ? rows[0].password : null;
}

async function create({ fullName, email, passwordHash }) {
    const { rows } = await pool.query(
        `INSERT INTO students (full_name, email, password)
         VALUES ($1, $2, $3)
         RETURNING ${PUBLIC_COLUMNS}`,
        [fullName, email, passwordHash]
    );

    return rows[0];
}

async function updateFullName(id, fullName) {
    const { rows } = await pool.query(
        `UPDATE students
         SET full_name = $1
         WHERE id = $2
         RETURNING ${PUBLIC_COLUMNS}`,
        [fullName, id]
    );

    return rows[0] || null;
}

async function updatePassword(id, passwordHash) {
    await pool.query("UPDATE students SET password = $1 WHERE id = $2", [
        passwordHash,
        id
    ]);
}

async function remove(id) {
    const { rowCount } = await pool.query(
        "DELETE FROM students WHERE id = $1",
        [id]
    );

    return rowCount > 0;
}

module.exports = {
    findById,
    findByEmailWithPassword,
    findPasswordHashById,
    create,
    updateFullName,
    updatePassword,
    remove
};
