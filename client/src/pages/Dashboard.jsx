
import { useEffect, useState } from "react";
import {
    Plus,
    Sparkles,
    Layers
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import PromptCard from "../components/PromptCard";
import PromptForm from "../components/PromptForm";
import PromptDetails from "../components/PromptDetails";
import { capsuleAPI, categoryAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
    const { user } = useAuth();

    const [prompts, setPrompts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [showForm, setShowForm] = useState(false);
    const [selectedPrompt, setSelectedPrompt] = useState(null);
    const [viewingPrompt, setViewingPrompt] = useState(null);

    const [selectedCategory, setSelectedCategory] = useState("All");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadDashboard();
    }, []);

    async function loadDashboard() {
        try {
            setLoading(true);
            setError("");

            const [promptData, categoryData] = await Promise.all([
                capsuleAPI.getAll(),
                categoryAPI.getAll()
            ]);

            setPrompts(promptData);
            setCategories(categoryData);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    function openCreateForm() {
        setViewingPrompt(null);
        setSelectedPrompt(null);
        setShowForm(true);
    }

    function openEditForm(prompt) {
        setViewingPrompt(null);
        setSelectedPrompt(prompt);
        setShowForm(true);
    }

    function openDetails(prompt) {
        setViewingPrompt(prompt);
    }

    async function handleSave(data) {
        if (selectedPrompt) {
            await capsuleAPI.update(selectedPrompt.id, data);
        } else {
            await capsuleAPI.create(data);
        }

        setShowForm(false);
        setSelectedPrompt(null);

        await loadDashboard();
    }

    async function handleDelete(id) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this prompt?"
        );

        if (!confirmed) return;

        try {
            await capsuleAPI.delete(id);
            await loadDashboard();
        } catch (error) {
            setError(error.message);
        }
    }

    const filteredPrompts = prompts.filter((prompt) => {
        return (
            selectedCategory === "All" ||
            prompt.category === selectedCategory
        );
    });

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <div>
                        <p className="eyebrow">YOUR WORKSPACE</p>

                        <h1>
                            Welcome back{user?.username
                                ? `, ${user.username}`
                                : ""}!
                        </h1>

                        <p>Organize and improve your AI prompts.</p>
                    </div>

                    <button
                        className="primary-button"
                        onClick={openCreateForm}
                    >
                        <Plus size={18} />
                        Add New Prompt
                    </button>
                </header>

                <section className="stats-grid">
                    <div className="stat-card">
                        <Layers size={22} />
                        <div>
                            <p>Total Prompts</p>
                            <h2>{prompts.length}</h2>
                        </div>
                    </div>

                    <div className="stat-card">
                        <Sparkles size={22} />
                        <div>
                            <p>Categories</p>
                            <h2>{categories.length}</h2>
                        </div>
                    </div>
                </section>

                <section className="library-section">
                    <div className="library-heading">
                        <div>
                            <h2>Saved Prompts</h2>
                            <p>Manage your saved AI prompts.</p>
                        </div>
                    </div>

                    <div className="filter-bar">
                        <select
                            value={selectedCategory}
                            onChange={(e) =>
                                setSelectedCategory(e.target.value)
                            }
                        >
                            <option value="All">All Categories</option>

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

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    {loading ? (
                        <p>Loading prompts...</p>
                    ) : filteredPrompts.length === 0 ? (
                        <div className="empty-state">
                            <Sparkles size={35} />

                            <h3>No prompts found</h3>

                            <p>
                                {prompts.length === 0
                                    ? "Start building your personal AI prompt library."
                                    : "Try another category."}
                            </p>

                            {prompts.length === 0 && (
                                <button
                                    className="primary-button"
                                    onClick={openCreateForm}
                                >
                                    <Plus size={17} />
                                    Create Your First Prompt
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="prompt-grid">
                            {filteredPrompts.map((prompt) => (
                                <PromptCard
                                    key={prompt.id}
                                    prompt={prompt}
                                    onView={openDetails}
                                    onEdit={openEditForm}
                                    onDelete={handleDelete}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </main>

            {showForm && (
                <PromptForm
                    prompt={selectedPrompt}
                    onClose={() => {
                        setShowForm(false);
                        setSelectedPrompt(null);
                    }}
                    onSave={handleSave}
                />
            )}

            {viewingPrompt && (
                <PromptDetails
                    prompt={viewingPrompt}
                    onClose={() => setViewingPrompt(null)}
                    onEdit={openEditForm}
                />
            )}
        </div>
    );
}

export default Dashboard;
