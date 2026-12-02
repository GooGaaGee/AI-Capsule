
import { useEffect, useState } from "react";
import { X, Plus } from "lucide-react";
import { categoryAPI } from "../services/api";
import CategoryModal from "./CategoryModal";

const emptyForm = {
    project_name: "",
    prompt_title: "",
    prompt_version: "v1",
    prompt_text: "",
    response_summary: "",
    category: "",
    usefulness: "",
    reviewed: false,
    improved: false,
    screenshot_url: "",
    notes: ""
};

function PromptForm({ prompt, onClose, onSave }) {
    const [form, setForm] = useState(emptyForm);
    const [categories, setCategories] = useState([]);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const isEditing = Boolean(prompt);

    useEffect(() => {
        loadCategories();

        if (prompt) {
            setForm({
                ...emptyForm,
                ...prompt,
                reviewed: Boolean(prompt.reviewed),
                improved: Boolean(prompt.improved),
                category: prompt.category || ""
            });
        }
    }, [prompt]);

    async function loadCategories() {
        try {
            const data = await categoryAPI.getAll();
            setCategories(data);
        } catch (error) {
            setError(error.message);
        }
    }

    function handleChange(e) {
        const { name, value, type, checked } = e.target;

        if (name === "category" && value === "__add_new__") {
            setShowCategoryModal(true);
            return;
        }

        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    }

    function handleCategoryAdded(category) {
        setCategories((prev) => [...prev, category]);

        setForm((prev) => ({
            ...prev,
            category: category.name
        }));
    }

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");

            await onSave({
                ...form,
                reviewed: Number(form.reviewed),
                improved: Number(form.improved),
                category: form.category || null,
                usefulness: form.usefulness || null,
                screenshot_url: form.screenshot_url || null,
                prompt_version: form.prompt_version || null,
                response_summary: form.response_summary || null,
                notes: form.notes || null
            });

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <div className="modal-overlay" onClick={onClose}>
                <div
                    className="modal prompt-modal"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="modal-header">
                        <div>
                            <h2>
                                {isEditing ? "Edit Prompt" : "Add New Prompt"}
                            </h2>
                            <p>
                                {isEditing
                                    ? "Update your saved prompt."
                                    : "Save a useful AI prompt to your library."}
                            </p>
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
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Project Name *</label>
                                <input
                                    name="project_name"
                                    value={form.project_name}
                                    onChange={handleChange}
                                    placeholder="e.g. SmartFarm"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Prompt Title *</label>
                                <input
                                    name="prompt_title"
                                    value={form.prompt_title}
                                    onChange={handleChange}
                                    placeholder="e.g. Generate Python Code"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Prompt Version</label>
                                <input
                                    name="prompt_version"
                                    value={form.prompt_version}
                                    onChange={handleChange}
                                    placeholder="e.g. v1"
                                />
                            </div>

                            <div className="form-group">
                                <label>Category</label>

                                <select
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                >
                                    <option value="">Select category</option>

                                    <option value="__add_new__">
                                        + Add New Category
                                    </option>

                                    {categories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.name}
                                        >
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group full-width">
                                <label>Prompt Text *</label>
                                <textarea
                                    name="prompt_text"
                                    value={form.prompt_text}
                                    onChange={handleChange}
                                    placeholder="Enter your AI prompt..."
                                    rows={5}
                                    required
                                />
                            </div>

                            <div className="form-group full-width">
                                <label>Response Summary</label>
                                <textarea
                                    name="response_summary"
                                    value={form.response_summary}
                                    onChange={handleChange}
                                    placeholder="Summarize the AI response..."
                                    rows={3}
                                />
                            </div>

                            <div className="form-group">
                                <label>Usefulness</label>
                                <select
                                    name="usefulness"
                                    value={form.usefulness}
                                    onChange={handleChange}
                                >
                                    <option value="">Not rated</option>
                                    <option value="Good">Good</option>
                                    <option value="Needs Improvement">
                                        Needs Improvement
                                    </option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Screenshot URL</label>
                                <input
                                    type="url"
                                    name="screenshot_url"
                                    value={form.screenshot_url}
                                    onChange={handleChange}
                                    placeholder="https://..."
                                />
                            </div>

                            <div className="form-group full-width checkbox-group">
                                <label>
                                    <input
                                        type="checkbox"
                                        name="reviewed"
                                        checked={form.reviewed}
                                        onChange={handleChange}
                                    />
                                    Response reviewed
                                </label>

                                <label>
                                    <input
                                        type="checkbox"
                                        name="improved"
                                        checked={form.improved}
                                        onChange={handleChange}
                                    />
                                    Prompt improved
                                </label>
                            </div>

                            <div className="form-group full-width">
                                <label>Notes</label>
                                <textarea
                                    name="notes"
                                    value={form.notes}
                                    onChange={handleChange}
                                    placeholder="Add your personal notes..."
                                    rows={3}
                                />
                            </div>
                        </div>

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
                                {loading
                                    ? "Saving..."
                                    : isEditing
                                        ? "Save Changes"
                                        : "Create Prompt"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {showCategoryModal && (
                <CategoryModal
                    onClose={() => setShowCategoryModal(false)}
                    onCategoryAdded={handleCategoryAdded}
                />
            )}
        </>
    );
}

export default PromptForm;
