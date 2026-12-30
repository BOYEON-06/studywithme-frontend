import React, { useState } from "react";
import { renderMarkdown } from "../utils/markdown";

type ManualAssignmentModalProps = {
    onClose: () => void;
    onCreate: (title: string, content: string, dueDate: string) => Promise<void>;
};

const ManualAssignmentModal: React.FC<ManualAssignmentModalProps> = ({
    onClose,
    onCreate,
}) => {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [creating, setCreating] = useState(false);
    const [isMaximized, setIsMaximized] = useState(true);
    const [showPreview, setShowPreview] = useState(false);

    const handleToggleMaximize = () => {
        setIsMaximized(!isMaximized);
    };

    const handleToolbarClick = (syntax: string, placeholder = "") => {
        const textarea = document.getElementById("manual-assignment-textarea") as HTMLTextAreaElement;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = textarea.value;
        const selected = text.substring(start, end);

        let replacement = "";
        if (syntax === "bold") {
            replacement = `**${selected || placeholder || "굵은 텍스트"}**`;
        } else if (syntax === "italic") {
            replacement = `*${selected || placeholder || "기울임 텍스트"}*`;
        } else if (syntax === "h1") {
            replacement = `\n# ${selected || placeholder || "제목 1"}\n`;
        } else if (syntax === "h2") {
            replacement = `\n## ${selected || placeholder || "제목 2"}\n`;
        } else if (syntax === "code") {
            replacement = `\`${selected || placeholder || "코드"}\``;
        } else if (syntax === "codeblock") {
            replacement = `\n\`\`\`javascript\n${selected || placeholder || "// 코드 입력"}\n\`\`\`\n`;
        } else if (syntax === "link") {
            replacement = `[${selected || placeholder || "링크 텍스트"}](https://example.com)`;
        }

        const newContent = text.substring(0, start) + replacement + text.substring(end);
        setContent(newContent);

        setTimeout(() => {
            textarea.focus();
            const newCursorPos = start + replacement.length;
            textarea.setSelectionRange(newCursorPos, newCursorPos);
        }, 0);
    };

    const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key !== "Tab") return;
        e.preventDefault();

        const textarea = e.currentTarget;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const value = textarea.value;
        const indent = "    ";

        if (e.shiftKey) {
            const lineStart = value.lastIndexOf("\n", start - 1) + 1;
            let removeCount = 0;
            if (value[lineStart] === "\t") {
                removeCount = 1;
            } else {
                const match = value.slice(lineStart).match(/^ {1,4}/);
                if (match) removeCount = match[0].length;
            }
            if (removeCount > 0) {
                const newValue = value.slice(0, lineStart) + value.slice(lineStart + removeCount);
                setContent(newValue);
                setTimeout(() => {
                    textarea.setSelectionRange(
                        Math.max(lineStart, start - removeCount),
                        Math.max(lineStart, end - removeCount)
                    );
                }, 0);
            }
            return;
        }

        const newValue = value.slice(0, start) + indent + value.slice(end);
        setContent(newValue);
        setTimeout(() => {
            textarea.setSelectionRange(start + indent.length, start + indent.length);
        }, 0);
    };

    const handleCreate = async () => {
        if (!title.trim()) {
            alert("과제 제목을 입력하세요.");
            return;
        }

        if (!content.trim()) {
            alert("과제 내용을 입력하세요.");
            return;
        }

        if (!dueDate.trim()) {
            alert("마감일을 입력하세요.");
            return;
        }

        try {
            setCreating(true);
            const formattedDueDate = dueDate.replace("T", " ") + ":00";
            await onCreate(title, content, formattedDueDate);
            onClose();
        } catch (error) {
            console.error(error);
            alert("과제 생성에 실패했습니다. 로그인 상태 또는 권한을 확인해주세요.");
        } finally {
            setCreating(false);
        }
    };

    const handleClose = () => {
        if (creating) return;
        onClose();
    };

    return (
        <div className="modal-overlay" onClick={handleClose}>
            <div className={`study-modal manual-assignment-modal ${isMaximized ? 'maximized' : ''}`} onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <div>
                        <p className="modal-label">Manual Assignment</p>
                        <h2>수동 과제 출제</h2>
                    </div>

                    <div className="modal-header-actions">
                        <button
                            type="button"
                            className="modal-max-btn"
                            onClick={handleToggleMaximize}
                            title={isMaximized ? "이전 크기로 복원" : "전체화면"}
                        >
                            {isMaximized ? (
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7"/>
                                </svg>
                            ) : (
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
                                </svg>
                            )}
                        </button>
                        <button className="modal-close-btn" onClick={handleClose}>
                            ×
                        </button>
                    </div>
                </div>

                <div className="modal-form modal-form-flex">
                    <label className="modal-field-block">
                        과제 제목
                        <input
                            type="text"
                            placeholder="예: 첫 번째 과제 테스트"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </label>

                    <label className="modal-field-block">
                        마감일
                        <input
                            type="datetime-local"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                        />
                    </label>

                    <div className="modal-editor-group">
                        <label className="modal-editor-label">
                            과제 내용
                        </label>
                        <div className="markdown-editor-split fixed-height">
                            <div className="editor-left-pane">
                                <div className="pane-header-container">
                                    <span className="pane-header">작성하기</span>
                                    <div className="markdown-toolbar">
                                        <button type="button" onClick={() => handleToolbarClick("h1", "제목 1")} title="제목 1 (H1)">H1</button>
                                        <button type="button" onClick={() => handleToolbarClick("h2", "제목 2")} title="제목 2 (H2)">H2</button>
                                        <button type="button" onClick={() => handleToolbarClick("bold", "텍스트")} className="toolbar-bold" title="굵게 (Bold)">B</button>
                                        <button type="button" onClick={() => handleToolbarClick("italic", "텍스트")} className="toolbar-italic" title="기울임 (Italic)">I</button>
                                        <button type="button" onClick={() => handleToolbarClick("code", "코드")} title="인라인 코드">Code</button>
                                        <button type="button" onClick={() => handleToolbarClick("codeblock", "// 코드 작성")} title="코드 블록">Code Block</button>
                                        <button type="button" onClick={() => handleToolbarClick("link", "링크 텍스트")} title="하이퍼링크">Link</button>

                                        <button
                                            type="button"
                                            className={`preview-toggle-btn ${showPreview ? 'active' : ''}`}
                                            onClick={() => setShowPreview(!showPreview)}
                                            title={showPreview ? "미리보기 숨기기" : "미리보기 보이기"}
                                        >
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                {showPreview ? (
                                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>
                                                ) : (
                                                    <>
                                                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                                                        <line x1="1" y1="1" x2="23" y2="23"/>
                                                    </>
                                                )}
                                            </svg>
                                            미리보기
                                        </button>
                                    </div>
                                </div>
                                <textarea
                                    id="manual-assignment-textarea"
                                    placeholder="과제 내용을 마크다운(Markdown) 문법을 사용해 입력하세요."
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    onKeyDown={handleTextareaKeyDown}
                                />
                            </div>
                            {showPreview && (
                                <div className="editor-right-pane">
                                    <div className="pane-header-container">
                                        <span className="pane-header">실시간 미리보기</span>
                                    </div>
                                    <div
                                        className="markdown-preview markdown-body"
                                        dangerouslySetInnerHTML={renderMarkdown(content || "*입력된 내용이 없습니다.*")}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="modal-actions">
                    <button className="modal-cancel-btn" onClick={handleClose}>
                        취소
                    </button>

                    <button
                        className="modal-submit-btn"
                        onClick={handleCreate}
                        disabled={creating}
                    >
                        {creating ? "등록 중..." : "과제 등록"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ManualAssignmentModal;