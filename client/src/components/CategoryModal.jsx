
import { useState } from "react";
import { X, Plus } from "lucide-react";
import { categoryAPI } from "../services/api";

function CategoryModal({ onClose, onCategoryAdded }) {
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();

        if (!name.trim()) {
            setError("Please enter a category name.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const newCategory = await categoryAPI.create(name.trim());

            onCategoryAdded(newCategory);
            onClose();

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-header">
                    <div>
                        <h2>Add New Category</h2>
                        <p>Create a category for your prompts.</p>
                    </div>

                    <button
                        type="button"
                        className="icon-button"
                        onClick={onClose}
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <label htmlFor="category-name">
                        Category Name
                    </label>

                    <input
                        id="category-name"
                        type="text"
                        placeholder="e.g. Coding, Research, Writing"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={50}
                        autoFocus
                    />

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    <div className="modal-actions">
                        <button
                            type="button"
                            className="secondary-button"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={loading}
                        >
                            <Plus size={16} />
                            {loading ? "Adding..." : "Add Category"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CategoryModal;
