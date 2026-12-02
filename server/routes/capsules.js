
import express from "express";
import db from "../db.js";
import { requireAuth } from "../middleware.js";

const router = express.Router();

// All capsule routes require authentication
router.use(requireAuth);

// Error handler
function sendError(res, status, message) {
    return res.status(status).json({ error: message });
}

// Validate ID
function isValidId(id) {
    return /^\d+$/.test(id) && Number(id) > 0;
}

// Validate prompt data
function validatePromptData(data, userId, existing = {}) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return "Request body must be a valid object";
    }
    
    const validated = {
        project_name: data.project_name ?? existing.project_name,
        prompt_title: data.prompt_title ?? existing.prompt_title,
        prompt_version: data.prompt_version ?? existing.prompt_version ?? null,
        prompt_text: data.prompt_text ?? existing.prompt_text,
        response_summary: data.response_summary ?? existing.response_summary ?? null,
        category: data.category ?? existing.category ?? null,
        usefulness: data.usefulness ?? existing.usefulness ?? null,
        reviewed: data.reviewed ?? existing.reviewed ?? 0,
        improved: data.improved ?? existing.improved ?? 0,
        screenshot_url: data.screenshot_url ?? existing.screenshot_url ?? null,
        notes: data.notes ?? existing.notes ?? null
    };

    // Required fields
    if (
        typeof validated.project_name !== "string" ||
        !validated.project_name.trim()
    ) {
        return "Project name is required";
    }

    if (
        typeof validated.prompt_title !== "string" ||
        !validated.prompt_title.trim()
    ) {
        return "Prompt title is required";
    }

    if (
        typeof validated.prompt_text !== "string" ||
        !validated.prompt_text.trim()
    ) {
        return "Prompt text is required";
    }

    // Validate optional text fields
    const textFields = [
        "prompt_version",
        "response_summary",
        "category",
        "usefulness",
        "screenshot_url",
        "notes"
    ];

    for (const field of textFields) {
        const value = validated[field];

        if (value !== null && typeof value !== "string") {
            return `${field} must be text`;
        }
    }

    // Validate boolean fields
    for (const field of ["reviewed", "improved"]) {
        if (![0, 1, true, false].includes(validated[field])) {
            return `${field} must be true or false`;
        }

        validated[field] = Number(Boolean(validated[field]));
    }

    // Check category belongs to this user
    if (validated.category !== null) {
        const category = db.prepare(`
            SELECT id FROM categories
            WHERE user_id = ? AND name = ?
        `).get(userId, validated.category);

        if (!category) {
            return "Category does not exist";
        }
    }

    // Trim text fields
    validated.project_name = validated.project_name.trim();
    validated.prompt_title = validated.prompt_title.trim();
    validated.prompt_text = validated.prompt_text.trim();

    return validated;
}

// GET /api/capsules
// Retrieve all prompts belonging to the user
router.get("/", (req, res) => {
    try {
        const prompts = db.prepare(`
            SELECT * FROM capsules
            WHERE user_id = ?
            ORDER BY id DESC
        `).all(req.user.id);

        return res.json(prompts);

    } catch (error) {
        console.error("GET capsules error:", error);
        return sendError(res, 500, "Internal server error");
    }
});

// GET /api/capsules/:id
// Retrieve one prompt
router.get("/:id", (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return sendError(res, 400, "Invalid capsule ID");
        }

        const prompt = db.prepare(`
            SELECT * FROM capsules
            WHERE id = ? AND user_id = ?
        `).get(Number(id), req.user.id);

        if (!prompt) {
            return sendError(res, 404, "Capsule not found");
        }

        return res.json(prompt);

    } catch (error) {
        console.error("GET capsule error:", error);
        return sendError(res, 500, "Internal server error");
    }
});

// POST /api/capsules
// Create a new prompt
router.post("/", (req, res) => {
    try {
        const validated = validatePromptData(
            req.body,
            req.user.id,
        );

        if (typeof validated === "string") {
            return sendError(res, 400, validated);
        }

        const result = db.prepare(`
            INSERT INTO capsules (
                user_id,
                project_name,
                prompt_title,
                prompt_version,
                prompt_text,
                response_summary,
                category,
                usefulness,
                reviewed,
                improved,
                screenshot_url,
                notes
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            req.user.id,
            validated.project_name,
            validated.prompt_title,
            validated.prompt_version,
            validated.prompt_text,
            validated.response_summary,
            validated.category,
            validated.usefulness,
            validated.reviewed,
            validated.improved,
            validated.screenshot_url,
            validated.notes
        );

        const newPrompt = db.prepare(`
            SELECT * FROM capsules
            WHERE id = ? AND user_id = ?
        `).get(Number(result.lastInsertRowid), req.user.id);

        return res.status(201).json(newPrompt);

    } catch (error) {
        console.error("POST capsule error:", error);
        return sendError(res, 500, "Internal server error");
    }
});

// PUT /api/capsules/:id
// Update an existing prompt
router.put("/:id", (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return sendError(res, 400, "Invalid capsule ID");
        }

        const existingPrompt = db.prepare(`
            SELECT * FROM capsules
            WHERE id = ? AND user_id = ?
        `).get(Number(id), req.user.id);

        if (!existingPrompt) {
            return sendError(res, 404, "Capsule not found");
        }

        const validated = validatePromptData(
            req.body,
            req.user.id,
            existingPrompt
        );

        if (typeof validated === "string") {
            return sendError(res, 400, validated);
        }

        db.prepare(`
            UPDATE capsules
            SET
                project_name = ?,
                prompt_title = ?,
                prompt_version = ?,
                prompt_text = ?,
                response_summary = ?,
                category = ?,
                usefulness = ?,
                reviewed = ?,
                improved = ?,
                screenshot_url = ?,
                notes = ?
            WHERE id = ? AND user_id = ?
        `).run(
            validated.project_name,
            validated.prompt_title,
            validated.prompt_version,
            validated.prompt_text,
            validated.response_summary,
            validated.category,
            validated.usefulness,
            validated.reviewed,
            validated.improved,
            validated.screenshot_url,
            validated.notes,
            Number(id),
            req.user.id
        );

        const updatedPrompt = db.prepare(`
            SELECT * FROM capsules
            WHERE id = ? AND user_id = ?
        `).get(Number(id), req.user.id);

        return res.json(updatedPrompt);

    } catch (error) {
        console.error("PUT capsule error:", error);
        return sendError(res, 500, "Internal server error");
    }
});

// DELETE /api/capsules/:id
// Delete a prompt
router.delete("/:id", (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return sendError(res, 400, "Invalid capsule ID");
        }

        const result = db.prepare(`
            DELETE FROM capsules
            WHERE id = ? AND user_id = ?
        `).run(Number(id), req.user.id);

        if (result.changes === 0) {
            return sendError(res, 404, "Capsule not found");
        }

        return res.json({
            deleted: true,
            id: Number(id)
        });

    } catch (error) {
        console.error("DELETE capsule error:", error);
        return sendError(res, 500, "Internal server error");
    }
});

export default router;
