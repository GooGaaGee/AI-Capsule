
import {
    Pencil,
    Trash2,
    CheckCircle,
    Clock,
    Tag
} from "lucide-react";

function PromptCard({ prompt, onView, onEdit, onDelete }) {
    return (
        <article
            className="prompt-card clickable-card"
            onClick={() => onView(prompt)}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onView(prompt);
                }
            }}
            role="button"
            tabIndex={0}
            aria-label={`View details for ${prompt.prompt_title}`}
        >
            <div className="prompt-card-top">
                <span className="category-tag">
                    <Tag size={13} />
                    {prompt.category || "Uncategorized"}
                </span>

                <span className="version-tag">
                    {prompt.prompt_version || "v1"}
                </span>
            </div>

            <p className="project-name">{prompt.project_name}</p>

            <h3>{prompt.prompt_title}</h3>

            <p className="prompt-preview">
                {prompt.prompt_text}
            </p>

            <div className="prompt-status">
                <span>
                    {prompt.reviewed
                        ? <CheckCircle size={15} />
                        : <Clock size={15} />}
                    {prompt.reviewed ? "Reviewed" : "Not reviewed"}
                </span>

                <span>
                    {prompt.usefulness || "Not rated"}
                </span>
            </div>

            <div className="prompt-card-actions">
                <button
                    className="secondary-button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onEdit(prompt);
                    }}
                >
                    <Pencil size={15} />
                    Edit
                </button>

                <button
                    className="delete-button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(prompt.id);
                    }}
                >
                    <Trash2 size={15} />
                    Delete
                </button>
            </div>
        </article>
    );
}

export default PromptCard;
