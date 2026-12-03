const HttpError = require("../utils/HttpError");

// Անհայտ /api/... հասցե
function notFound(req, res) {
    res.status(404).json({ message: "Not found" });
}

// Միասնական սխալների մշակում. controller-ներում try/catch պետք չէ,
// Express 5-ը async սխալները ավտոմատ փոխանցում է այստեղ։
// 4 պարամետրը պարտադիր է, այլապես Express-ը սա error handler չի համարի։
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof HttpError) {
        return res.status(err.status).json({ message: err.message });
    }

    // Սխալ JSON մարմին
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Invalid JSON body" });
    }

    if (err.type === "entity.too.large") {
        return res.status(413).json({ message: "Request body is too large" });
    }

    // PostgreSQL unique violation. students աղյուսակում id-ից բացի unique է միայն email-ը
    if (err.code === "23505") {
        return res.status(409).json({ message: "Email is already registered" });
    }

    console.error(err);
    res.status(500).json({ message: "Server error" });
}

module.exports = { notFound, errorHandler };
