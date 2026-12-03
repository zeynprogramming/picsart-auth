const bcrypt = require("bcrypt");
const users = require("../repositories/user.repository");
const HttpError = require("../utils/HttpError");
const {
    isNonEmptyString,
    normalizeEmail,
    parseFullName,
    parseEmail,
    parseNewPassword
} = require("../utils/validators");
const { signToken, setAuthCookie, clearAuthCookie } = require("../utils/token");

const SALT_ROUNDS = 10;

// Եթե email-ը գոյություն չունի, միևնույն է համեմատում ենք hash-ի հետ,
// որպեսզի պատասխանի ժամանակից հնարավոր չլինի պարզել՝ email-ը գրանցված է, թե ոչ
const DUMMY_HASH = bcrypt.hashSync("dummy-password", SALT_ROUNDS);

// Ստուգում է օգտատիրոջ ընթացիկ գաղտնաբառը (change password, delete account)
async function assertPasswordMatches(userId, password, errorMessage) {
    const passwordHash = await users.findPasswordHashById(userId);

    if (!passwordHash) {
        throw new HttpError(404, "User not found");
    }

    const isValid = await bcrypt.compare(password, passwordHash);

    if (!isValid) {
        throw new HttpError(401, errorMessage);
    }
}

// POST /api/auth/register  { full_name, email, password }
async function register(req, res) {
    const body = req.body ?? {};

    const fullName = parseFullName(body.full_name);
    const email = parseEmail(body.email);
    const password = parseNewPassword(body.password);

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Կրկնվող email-ի դեպքում PostgreSQL-ը UNIQUE-ով սխալ է տալիս (տե՛ս errorHandler),
    // դա նաև պաշտպանում է միաժամանակյա գրանցումներից
    const user = await users.create({ fullName, email, passwordHash });

    res.status(201).json({ message: "Registration successful", user });
}

// POST /api/auth/login  { email, password }
async function login(req, res) {
    const { email, password } = req.body ?? {};

    if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
        throw new HttpError(400, "Email and password are required");
    }

    const user = await users.findByEmailWithPassword(normalizeEmail(email));

    const isValid = await bcrypt.compare(
        password,
        user ? user.password : DUMMY_HASH
    );

    if (!user || !isValid) {
        throw new HttpError(401, "Invalid email or password");
    }

    setAuthCookie(res, signToken(user));

    res.status(200).json({
        message: "Login successful",
        user: { id: user.id, full_name: user.full_name, email: user.email }
    });
}

// POST /api/auth/logout
function logout(req, res) {
    clearAuthCookie(res);
    res.status(200).json({ message: "Logout successful" });
}

// GET /api/auth/profile
async function getProfile(req, res) {
    const user = await users.findById(req.user.id);

    if (!user) {
        throw new HttpError(404, "User not found");
    }

    res.status(200).json({ message: "Access granted", user });
}

// PATCH /api/auth/profile  { full_name }
async function updateProfile(req, res) {
    const fullName = parseFullName((req.body ?? {}).full_name);

    const user = await users.updateFullName(req.user.id, fullName);

    if (!user) {
        throw new HttpError(404, "User not found");
    }

    res.status(200).json({ message: "Profile updated successfully", user });
}

// PATCH /api/auth/password  { current_password, new_password }
async function changePassword(req, res) {
    const { current_password: currentPassword, new_password: newPassword } =
        req.body ?? {};

    if (!isNonEmptyString(currentPassword) || !isNonEmptyString(newPassword)) {
        throw new HttpError(400, "All fields are required");
    }

    parseNewPassword(newPassword, "New password");

    await assertPasswordMatches(
        req.user.id,
        currentPassword,
        "Current password is incorrect"
    );

    const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await users.updatePassword(req.user.id, passwordHash);

    res.status(200).json({ message: "Password updated successfully" });
}

// DELETE /api/auth/account  { password }
async function deleteAccount(req, res) {
    const { password } = req.body ?? {};

    if (!isNonEmptyString(password)) {
        throw new HttpError(400, "Password is required");
    }

    await assertPasswordMatches(req.user.id, password, "Incorrect password");

    await users.remove(req.user.id);
    clearAuthCookie(res);

    res.status(200).json({ message: "Account deleted successfully" });
}

module.exports = {
    register,
    login,
    logout,
    getProfile,
    updateProfile,
    changePassword,
    deleteAccount
};
