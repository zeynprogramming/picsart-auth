const path = require("path");
const express = require("express");
const cookieParser = require("cookie-parser");
const apiRoutes = require("./routes");
const { notFound, errorHandler } = require("./middlewares/errorHandler");

const FRONTEND_DIR = path.join(__dirname, "..", "..", "frontend");

const app = express();

app.disable("x-powered-by");

// Ընդունում ենք JSON տվյալներ (չափը սահմանափակված է)
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// API
app.use("/api", apiRoutes);
app.use("/api", notFound);

// Frontend (index.html, style.css, script.js)
app.use(express.static(FRONTEND_DIR));

// Պետք է լինի վերջինը
app.use(errorHandler);

module.exports = app;
