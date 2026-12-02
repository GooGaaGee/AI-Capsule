
import "dotenv/config";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "node:path";
import { fileURLToPath } from "node:url";
import db from "./db.js";

import capsuleRoutes from "./routes/capsules.js";
import categoryRoutes from "./routes/categories.js";
import authRoutes from "./routes/auth.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Find the React build folder
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.join(__dirname, "../client/dist");

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}));

app.use(express.json({ strict: false }));
app.use(cookieParser());

// Health check
app.get("/api/health", (req, res) => {
    return res.json({ status: "ok" });
});

// Database test
app.get("/api/test-db", (req, res) => {
    try {
        const result = db.prepare(
            "SELECT COUNT(*) AS total FROM capsules"
        ).get();

        return res.json({
            connected: true,
            totalCapsules: result.total
        });

    } catch (error) {
        console.error("Database error:", error);

        return res.status(500).json({
            error: "Database connection failed"
        });
    }
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/capsules", capsuleRoutes);
app.use("/api/categories", categoryRoutes);

// Return JSON for unknown API routes
app.use("/api", (req, res) => {
    return res.status(404).json({
        error: "Route not found"
    });
});

// Serve the React frontend
app.use(express.static(clientDistPath));

// Handle React frontend routes
app.get("/{*splat}", (req, res) => {
    return res.sendFile(path.join(clientDistPath, "index.html"));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
