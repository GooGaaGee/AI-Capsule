import express from "express";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import db from "../db.js";
import {requireAuth} from "../middleware.js";

const router = express.Router();

const FRONTEND_URL =
    process.env.FRONTEND_URL || "http://localhost:5173";

const BACKEND_URL =
    process.env.BACKEND_URL || "http://localhost:5000";

const CALLBACK_URL =
    `${BACKEND_URL}/api/auth/github/callback`;

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/"
};

// Start GitHub OAuth
router.get("/github", (req, res) => {
    try {
        const state = crypto.randomBytes(32).toString("hex");

        res.cookie("oauth_state", state, {
            ...cookieOptions,
            maxAge: 10 * 60 * 1000
        });

        const params = new URLSearchParams({
            client_id: process.env.GITHUB_CLIENT_ID,
            redirect_uri: CALLBACK_URL,
            scope: "read:user",
            state
        });

        return res.redirect(
            `https://github.com/login/oauth/authorize?${params}`
        );

    } catch (error) {
        console.error("GitHub login error:", error);

        return res.redirect(
            `${FRONTEND_URL}/?error=login_failed`
        );
    }
});

// GitHub OAuth callback
router.get("/github/callback", async (req, res) => {
    try {
        const { code, state } = req.query;
        const savedState = req.cookies?.oauth_state;

        // Clear OAuth state cookie
        res.clearCookie("oauth_state", cookieOptions);

        // Validate OAuth state
        if (
            !code ||
            !state ||
            !savedState ||
            state !== savedState
        ) {
            return res.redirect(
                `${FRONTEND_URL}/?error=invalid_oauth_state`
            );
        }

        // Exchange authorization code for access token
        const tokenResponse = await fetch(
            "https://github.com/login/oauth/access_token",
            {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    client_id: process.env.GITHUB_CLIENT_ID,
                    client_secret: process.env.GITHUB_CLIENT_SECRET,
                    code,
                    redirect_uri: CALLBACK_URL
                })
            }
        );

        const tokenData = await tokenResponse.json();

        if (!tokenResponse.ok || tokenData.error || !tokenData.access_token) {
            throw new Error("Failed to obtain GitHub access token");
        }

        // Retrieve GitHub user information
        const githubResponse = await fetch(
            "https://api.github.com/user",
            {
                headers: {
                    Authorization: `Bearer ${tokenData.access_token}`,
                    Accept: "application/vnd.github+json",
                    "X-GitHub-Api-Version": "2022-11-28",
                    "User-Agent": "AI-Capsule"
                }
            }
        );

        if (!githubResponse.ok) {
            throw new Error("Failed to retrieve GitHub account");
        }

        const githubUser = await githubResponse.json();

        const userId = `github:${githubUser.id}`;

        // Create or update user
        db.prepare(`
            INSERT INTO users (
                id,
                github_id,
                username,
                avatar_url
            )
            VALUES (?, ?, ?, ?)
            ON CONFLICT(github_id)
            DO UPDATE SET
                username = excluded.username,
                avatar_url = excluded.avatar_url
        `).run(
            userId,
            githubUser.id,
            githubUser.login,
            githubUser.avatar_url
        );

        // Generate JWT
        const token = jwt.sign(
            {
                id: userId,
                githubId: githubUser.id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        // Store JWT in HttpOnly cookie
        res.cookie("token", token, {
            ...cookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.redirect(`${FRONTEND_URL}/dashboard`);

    } catch (error) {
        console.error("GitHub callback error:", error.message);

        return res.redirect(
            `${FRONTEND_URL}/?error=authentication_failed`
        );
    }
});

router.get("/me", requireAuth, (req, res) => {
    const user = db.prepare(`
        SELECT id, github_id, username, avatar_url
        FROM users
        WHERE id = ?
    `).get(req.user.id);

    if (!user) {
        return res.status(401).json({
            error: "User not found"
        });
    }

    return res.json({
        id: user.id,
        githubId: user.github_id,
        username: user.username,
        avatarUrl: user.avatar_url
    });
});

// Logout
router.post("/logout", (req, res) => {
    res.clearCookie("token", cookieOptions);

    return res.json({
        message: "Logged out successfully"
    });
});

export default router;