
require("dotenv").config();

const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const path = require("path");
const pool = require("./db");
const { initDb } = require("./db");

const app = express();
const PORT = process.env.PORT || 3001;

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not set. Copy backend/.env.example to backend/.env");
    process.exit(1);
}

// Docker/localhost-ում աշխատում ենք HTTP-ով, ուստի secure cookie-ն պետք է ընտրովի լինի
const useSecureCookie = process.env.COOKIE_SECURE === "true";

const cookieOptions = {
    httpOnly: true,
    secure: useSecureCookie,
    sameSite: "strict"
};

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

// Թույլ ենք տալիս backend-ին ընդունել JSON տվյալներ
app.use(express.json());
app.use(cookieParser());


app.use(express.static(path.join(__dirname, "../frontend")));

// AUTHENTICATION MIDDLEWARE
function authenticateToken(req, res, next) {
    // Cookie-ից ստանում ենք Token-ը
    const token = req.cookies.token;

    // Եթե Token չկա, մուտքը մերժում ենք
    if (!token) {
        return res.status(401).json({
            message: "Access denied. Please login."
        });
    }

    try {
        // Ստուգում ենք Token-ի իսկությունը
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Օգտատիրոջ տվյալները փոխանցում ենք հաջորդ փուլին
        req.user = decoded;

        next();

    } catch (error) {
        return res.status(403).json({
            message: "Invalid or expired token"
        });
    }
}

// Գլխավոր հասցե
app.get("/", (req, res) => {
    res.send("Picsart Academy Authentication API");
});

// Ստուգում ենք տվյալների բազայի կապը
app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            message: "Database connected successfully",
            time: result.rows[0].now
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// USER REGISTRATION
app.post("/api/auth/register", async (req, res) => {
    try {
        const { fullName, password } = req.body;
        const email = normalizeEmail(req.body.email);

        // 1. Ստուգում ենք պարտադիր դաշտերը
        if (!fullName || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // 2. Ստուգում ենք՝ email-ն արդեն գրանցվա՞ծ է
        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        // 3. Ստուգում ենք գաղտնաբառի երկարությունը
        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long"
            });
        }

        // 4. Hashավորում ենք գաղտնաբառը
        const hashedPassword = await bcrypt.hash(password, 10);

        // 5. Պահպանում ենք օգտատիրոջը PostgreSQL-ում
        const result = await pool.query(
            `INSERT INTO users (full_name, email, password)
             VALUES ($1, $2, $3)
             RETURNING id, full_name, email, created_at`,
            [fullName.trim(), email, hashedPassword]
        );

        res.status(201).json({
            message: "Registration successful",
            user: result.rows[0]
        });

    } catch (error) {        
        console.error(error);

        // Պաշտպանություն նաև միաժամանակյա կրկնվող գրանցումից
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        res.status(500).json({
            message: "Server error"
        });
    }
});


// PROTECTED ROUTE
app.get("/api/auth/profile", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, full_name, email
             FROM users
             WHERE id = $1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Access granted",
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});

// UPDATE USER PROFILE
app.patch("/api/auth/profile", authenticateToken, async (req, res) => {
    try {
        const { fullName } = req.body;

        if (!fullName || !fullName.trim()) {
            return res.status(400).json({
                message: "Full name is required"
            });
        }

        const result = await pool.query(
            `UPDATE users
             SET full_name = $1
             WHERE id = $2
             RETURNING id, full_name, email`,
            [fullName.trim(), req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Profile updated successfully",
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});

// UPDATE USER PASSWORD
app.patch("/api/auth/password", authenticateToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "New password must be at least 8 characters long"
            });
        }

        // Ստանում ենք օգտատիրոջ ընթացիկ գաղտնաբառը
        const result = await pool.query(
            "SELECT password FROM users WHERE id = $1",
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Ստուգում ենք հին գաղտնաբառը
        const isPasswordValid = await bcrypt.compare(
            currentPassword,
            result.rows[0].password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Current password is incorrect"
            });
        }

        // Hash ենք անում նոր գաղտնաբառը
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Պահպանում ենք նոր գաղտնաբառը
        await pool.query(
            "UPDATE users SET password = $1 WHERE id = $2",
            [hashedPassword, req.user.id]
        );

        res.status(200).json({
            message: "Password updated successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});

// DELETE USER ACCOUNT
app.delete("/api/auth/account", authenticateToken, async (req, res) => {
    try {
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({
                message: "Password is required"
            });
        }

        // Ստանում ենք օգտատիրոջ գաղտնաբառը
        const result = await pool.query(
            "SELECT password FROM users WHERE id = $1",
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Հաստատում ենք գաղտնաբառը
        const isPasswordValid = await bcrypt.compare(
            password,
            result.rows[0].password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Incorrect password"
            });
        }

        // Ջնջում ենք օգտատիրոջ հաշիվը
        await pool.query(
            "DELETE FROM users WHERE id = $1",
            [req.user.id]
        );

        // Ջնջում ենք նաև Cookie-ն
        res.clearCookie("token", cookieOptions);

        res.status(200).json({
            message: "Account deleted successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});

// USER LOGOUT
app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("token", cookieOptions);

    res.status(200).json({
        message: "Logout successful"
    });
});

// USER LOGIN
app.post("/api/auth/login", async (req, res) => {
    try {
        const { password } = req.body;
        const email = normalizeEmail(req.body.email);

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const result = await pool.query(
            `SELECT id, full_name, email, password
             FROM users
             WHERE email = $1`,
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = result.rows[0];

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Ստեղծում ենք JWT Token
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        // Պահպանում ենք JWT Token-ը HttpOnly Cookie-ում
        res.cookie("token", token, { ...cookieOptions, maxAge: 60 * 60 * 1000 });

// Վերադարձնում ենք միայն օգտատիրոջ տվյալները
res.status(200).json({
    message: "Login successful",
    user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email
    }
});

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});

// Գործարկում ենք սերվերը
initDb()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Cannot initialize database:", err.message);
        process.exit(1);
    });
