const users = require("../repositories/user.repository");
const HttpError = require("../utils/HttpError");
const { parseId } = require("../utils/validators");

// GET /api/users/:id
async function getUserById(req, res) {
    const id = parseId(req.params.id);

    const user = await users.findById(id);

    if (!user) {
        throw new HttpError(404, "User not found");
    }

    res.status(200).json({ message: "User found", user });
}

module.exports = { getUserById };
