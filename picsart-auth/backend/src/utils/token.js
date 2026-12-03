const jwt = require("jsonwebtoken");
const env = require("../config/env");

const COOKIE_NAME = "token";
const TOKEN_TTL_SECONDS = 60 * 60; // 1 ժամ

const cookieOptions = {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: "strict"
};

function signToken(user) {
    return jwt.sign({ id: user.id, email: user.email }, env.jwtSecret, {
        algorithm: "HS256",
        expiresIn: TOKEN_TTL_SECONDS
    });
}

function verifyToken(token) {
    return jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
}

// JWT-ն պահում ենք HttpOnly cookie-ում (JavaScript-ը չի կարող կարդալ այն)
function setAuthCookie(res, token) {
    res.cookie(COOKIE_NAME, token, {
        ...cookieOptions,
        maxAge: TOKEN_TTL_SECONDS * 1000
    });
}

function clearAuthCookie(res) {
    res.clearCookie(COOKIE_NAME, cookieOptions);
}

module.exports = {
    COOKIE_NAME,
    signToken,
    verifyToken,
    setAuthCookie,
    clearAuthCookie
};
