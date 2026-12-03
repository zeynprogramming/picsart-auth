require("dotenv").config();

// Պարտադիր փոփոխականը բացակայելու դեպքում սերվերը չպետք է գործարկվի
function requireEnv(name) {
    const value = process.env[name];

    if (!value) {
        console.error(
            `${name} is not set. Copy backend/.env.example to backend/.env`
        );
        process.exit(1);
    }

    return value;
}

const env = {
    nodeEnv: process.env.NODE_ENV || "development",
    port: Number(process.env.PORT) || 3001,
    jwtSecret: requireEnv("JWT_SECRET"),

    // Docker/localhost-ում աշխատում ենք HTTP-ով, ուստի secure cookie-ն ընտրովի է
    cookieSecure: process.env.COOKIE_SECURE === "true",

    db: {
        connectionString: process.env.DATABASE_URL,
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT) || 5432,
        database: process.env.DB_NAME || "picsart_auth",
        user: process.env.DB_USER || "picsart_user",
        password: process.env.DB_PASSWORD
    }
};

module.exports = env;
