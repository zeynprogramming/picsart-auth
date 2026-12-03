const HttpError = require("../utils/HttpError");
const { COOKIE_NAME, verifyToken } = require("../utils/token");

// Պաշտպանված երթուղիների համար՝ ստուգում է JWT-ն cookie-ում
function authenticate(req, res, next) {
    const token = req.cookies[COOKIE_NAME];

    if (!token) {
        throw new HttpError(401, "Access denied. Please login.");
    }

    try {
        // Օգտատիրոջ տվյալները (id, email) փոխանցում ենք հաջորդ փուլին
        req.user = verifyToken(token);
    } catch {
        throw new HttpError(401, "Invalid or expired token");
    }

    next();
}

module.exports = authenticate;
