
import express from "express";
import db from "../db.js";
import { requireAuth } from "../middleware.js";

const router = express.Router();

router.use(requireAuth);

// GET /api/categories
router.get("/", (req, res) => {
    try {
        const categories = db.prepare(`
            SELECT * FROM categories
            WHERE user_id = ?
            ORDER BY name COLLATE NOCASE ASC
        `).all(req.user.id);

        return res.json(categories);

    } catch (error) {
        console.error("GET categories error:", error);
        return res.status(500).json({
            error: "Internal server error"
        });
    }
});

// POST /api/categories
router.post("/", (req, res) => {
    try {
        const { name } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                error: "Category name is required"
            });
        }

        const categoryName = name.trim();

        if (categoryName.length > 50) {
            return res.status(400).json({
                error: "Category name must be 50 characters or fewer"
            });
        }

        const existing = db.prepare(`
            SELECT id FROM categories
            WHERE user_id = ? AND name = ?
        `).get(req.user.id, categoryName);

        if (existing) {
            return res.status(409).json({
                error: "Category already exists"
            });
        }

        const result = db.prepare(`
            INSERT INTO categories (user_id, name)
            VALUES (?, ?)
        `).run(req.user.id, categoryName);

        const newCategory = db.prepare(`
            SELECT * FROM categories
            WHERE id = ? AND user_id = ?
        `).get(Number(result.lastInsertRowid), req.user.id);

        return res.status(201).json(newCategory);

    } catch (error) {
        console.error("POST category error:", error);
        return res.status(500).json({
            error: "Internal server error"
        });
    }
});

// DELETE /api/categories/:id
router.delete("/:id", (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id) || Number(id) <= 0) {
            return res.status(400).json({
                error: "Invalid category ID"
            });
        }

        const category = db.prepare(`
            SELECT * FROM categories
            WHERE id = ? AND user_id = ?
        `).get(Number(id), req.user.id);

        if (!category) {
            return res.status(404).json({
                error: "Category not found"
            });
        }

        const used = db.prepare(`
            SELECT COUNT(*) AS total FROM capsules
            WHERE user_id = ? AND category = ?
        `).get(req.user.id, category.name);

        if (used.total > 0) {
            return res.status(409).json({
                error: "Cannot delete a category currently used by prompts"
            });
        }

        db.prepare(`
            DELETE FROM categories
            WHERE id = ? AND user_id = ?
        `).run(Number(id), req.user.id);

        return res.json({
            deleted: true,
            id: Number(id)
        });

    } catch (error) {
        console.error("DELETE category error:", error);
        return res.status(500).json({
            error: "Internal server error"
        });
    }
});

export default router;
