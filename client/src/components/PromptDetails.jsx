
import { X, CheckCircle, Clock, Tag } from "lucide-react";

function PromptDetails({ prompt, onClose, onEdit }) {
    if (!prompt) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal prompt-modal"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-header">
                    <div>
                        <p className="project-name">
                            {prompt.project_name}
                        </p>
                        <h2>{prompt.prompt_title}</h2>
                        <p>Prompt details</p>
                    </div>

                    <button
                        type="button"
                        className="icon-button"
                        onClick={onClose}
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="prompt-details-content">
                    <div className="prompt-details-tags">
                        <span className="category-tag">
                            <Tag size={13} />
                            {prompt.category || "Uncategorized"}
                        </span>

                        <span className="version-tag">
                            {prompt.prompt_version || "v1"}
                        </span>
                    </div>

                    <div className="detail-section">
                        <h3>Prompt Text</h3>
                        <p className="detail-text">
                            {prompt.prompt_text}
                        </p>
                    </div>

                    <div className="detail-section">
                        <h3>Response Summary</h3>
                        <p className="detail-text">
                            {prompt.response_summary || "No summary provided."}
                        </p>
                    </div>

                    <div className="detail-section">
                        <h3>Prompt Status</h3>

                        <p>
                            {prompt.reviewed
                                ? <CheckCircle size={15} />
                                : <Clock size={15} />}
                            {" "}
                            {prompt.reviewed ? "Reviewed" : "Not reviewed"}
                        </p>

                        <p>
                            {prompt.improved
                                ? "Prompt improved"
                                : "Not improved"}
                        </p>

                        <p>
                            Usefulness: {prompt.usefulness || "Not rated"}
                        </p>
                    </div>

                    <div className="detail-section">
                        <h3>Notes</h3>
                        <p className="detail-text">
                            {prompt.notes || "No notes added."}
                        </p>
                    </div>

                    <div className="detail-section">
                        <h3>Screenshot</h3>

                        {prompt.screenshot_url ? (
                            <a
                                href={prompt.screenshot_url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                View Screenshot
                            </a>
                        ) : (
                            <p>No screenshot attached.</p>
                        )}
                    </div>

                    <div className="detail-section">
                        <h3>Created At</h3>
                        <p>
                            {prompt.created_at || "Not available"}
                        </p>
                    </div>
                </div>

                <div className="modal-actions">
                    <button
                        type="button"
                        className="secondary-button"
                        onClick={onClose}
                    >
                        Close
                    </button>

                    <button
                        type="button"
                        className="primary-button"
                        onClick={() => onEdit(prompt)}
                    >
                        Edit Prompt
                    </button>
                </div>
            </div>
        </div>
    );
}

export default PromptDetails;
