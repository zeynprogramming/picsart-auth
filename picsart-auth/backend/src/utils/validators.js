const HttpError = require("./HttpError");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Սահմանները համապատասխանում են db/init.sql-ի սյուների չափերին
const FULL_NAME_MAX_LENGTH = 100;
const EMAIL_MAX_LENGTH = 255;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_BYTES = 72; // bcrypt-ը 72 բայթից ավելին անտեսում է
const MAX_ID = 2147483647; // PostgreSQL INTEGER (SERIAL) առավելագույնը

const isNonEmptyString = (value) =>
    typeof value === "string" && value.trim() !== "";

const normalizeEmail = (value) => value.trim().toLowerCase();

// full_name
function parseFullName(value) {
    if (!isNonEmptyString(value)) {
        throw new HttpError(400, "Full name is required");
    }

    const fullName = value.trim();

    if (fullName.length > FULL_NAME_MAX_LENGTH) {
        throw new HttpError(
            400,
            `Full name must be at most ${FULL_NAME_MAX_LENGTH} characters long`
        );
    }

    return fullName;
}

// email
function parseEmail(value) {
    if (!isNonEmptyString(value)) {
        throw new HttpError(400, "Email is required");
    }

    const email = normalizeEmail(value);

    if (email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email)) {
        throw new HttpError(400, "Email is invalid");
    }

    return email;
}

// Նոր գաղտնաբառ (registration, change password)
function parseNewPassword(value, label = "Password") {
    if (typeof value !== "string" || value === "") {
        throw new HttpError(400, `${label} is required`);
    }

    if (value.length < PASSWORD_MIN_LENGTH) {
        throw new HttpError(
            400,
            `${label} must be at least ${PASSWORD_MIN_LENGTH} characters long`
        );
    }

    if (Buffer.byteLength(value, "utf8") > PASSWORD_MAX_BYTES) {
        throw new HttpError(
            400,
            `${label} must be at most ${PASSWORD_MAX_BYTES} bytes long`
        );
    }

    return value;
}

// URL-ի :id պարամետր
function parseId(value) {
    const id = Number(value);

    if (!/^[1-9]\d*$/.test(String(value)) || id > MAX_ID) {
        throw new HttpError(400, "Invalid user id");
    }

    return id;
}

module.exports = {
    isNonEmptyString,
    normalizeEmail,
    parseFullName,
    parseEmail,
    parseNewPassword,
    parseId
};
