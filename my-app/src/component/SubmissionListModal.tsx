import React, { useState } from "react";
import type { Assignment } from "../types/assignment";
import type { Submission } from "../types/submission";
import { renderMarkdown } from "../utils/markdown";

type SubmissionListModalProps = {
    assignment: Assignment;
    submissions: Submission[];
    loading: boolean;
    onClose: () => void;
    onGrade: (submissionId: number, score: number, feedback: string) => Promise<void>;
};

const SubmissionListModal: React.FC<SubmissionListModalProps> = ({
    assignment,
    submissions,
    loading,
    onClose,
    onGrade,
}) => {
    const [gradingId, setGradingId] = useState<number | null>(null);
    const [scoreInput, setScoreInput] = useState<string>("");
    const [feedbackInput, setFeedbackInput] = useState<string>("");
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [showAIAnswer, setShowAIAnswer] = useState<boolean>(false);
    const [isMaximized, setIsMaximized] = useState<boolean>(true);

    const handleStartGrade = (submission: Submission) => {
        setGradingId(submission.submissionId);
        setScoreInput(submission.score !== undefined && submission.score !== null ? String(submission.score) : "");
        setFeedbackInput(submission.feedback || "");
    };

    const handleCancelGrade = () => {
        setGradingId(null);
        setScoreInput("");
        setFeedbackInput("");
    };

    const handleSubmitGrade = async (submissionId: number) => {
        const score = parseInt(scoreInput, 10);
        if (isNaN(score) || score < 0 || score > 100) {
            alert("점수는 0점에서 100점 사이로 입력해주세요.");
            return;
        }
        if (!feedbackInput.trim()) {
            alert("피드백을 입력해주세요.");
            return;
        }

        try {
            setIsSubmitting(true);
            await onGrade(submissionId, score, feedbackInput);
            setGradingId(null);
            setScoreInput("");
            setFeedbackInput("");
        } catch {
            // 에러는 부모 컴포넌트가 핸들링
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className={`study-modal submission-workspace-modal ${isMaximized ? "maximized" : ""}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-header submit-modal-header">
                    <div>
                        <p className="modal-label">Submissions</p>
                        <h2>과제 제출 확인</h2>
                    </div>

                    <div className="modal-header-actions">
                        <button
                            type="button"
                            className="modal-max-btn"
                            onClick={() => setIsMaximized(!isMaximized)}
                            title={isMaximized ? "이전 크기로 복원" : "전체화면"}
                        >
                            {isMaximized ? (
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7" />
                                </svg>
                            ) : (
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                                </svg>
                            )}
                        </button>
                        <button className="modal-close-btn" onClick={onClose}>
                            ×
                        </button>
                    </div>
                </div>

                <div className="submit-workspace">
                    <section className="submit-problem-pane">
                        <div className="submit-problem-header">
                            <span className="submit-pane-badge">과제 지문</span>
                            <span className="submit-problem-due">마감일: {assignment.due}</span>
                        </div>
                        <h3 className="submit-problem-title">{assignment.title}</h3>
                        <div
                            className="markdown-body submit-problem-body"
                            dangerouslySetInnerHTML={renderMarkdown(assignment.content || "*과제 내용이 없습니다.*")}
                        />

                        {assignment.modelAnswer && (
                            <div className="model-answer-section">
                                <button
                                    type="button"
                                    className={`ai-model-answer-toggle ${showAIAnswer ? "open" : ""}`}
                                    onClick={() => setShowAIAnswer(!showAIAnswer)}
                                    aria-expanded={showAIAnswer}
                                >
                                    <span className="ai-model-answer-toggle-left">
                                        <span className="ai-model-answer-icon" aria-hidden="true">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M9 18h6" />
                                                <path d="M10 22h4" />
                                                <path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />
                                            </svg>
                                        </span>
                                        <span className="ai-model-answer-label">AI 모범 답안</span>
                                    </span>

                                    <span className="ai-model-answer-toggle-right">
                                        <span>{showAIAnswer ? "접기" : "모범 답안 보기"}</span>
                                        <svg
                                            className={`ai-model-answer-chevron ${showAIAnswer ? "rotated" : ""}`}
                                            width="16"
                                            height="16"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <polyline points="6 9 12 15 18 9" />
                                        </svg>
                                    </span>
                                </button>

                                {showAIAnswer && (
                                    <div
                                        className="ai-model-answer-content markdown-body"
                                        dangerouslySetInnerHTML={renderMarkdown(assignment.modelAnswer)}
                                    />
                                )}
                            </div>
                        )}
                    </section>

                    <section className="submit-editor-pane">
                        <div className="submission-pane-header">
                            <span className="pane-header">제출된 답안</span>
                            <span className="submission-count-badge">{submissions.length}명 제출</span>
                        </div>

                        <div className="submission-list-scroll">
                            {loading && (
                                <p className="empty-text">제출 목록을 불러오는 중...</p>
                            )}

                            {!loading && submissions.length === 0 && (
                                <div className="submission-empty-box">
                                    <p className="empty-text">아직 제출한 스터디원이 없습니다.</p>
                                </div>
                            )}

                            {!loading &&
                                submissions.map((submission) => (
                                    <div className="submission-item" key={submission.submissionId}>
                                        <div className="submission-row">
                                            <div className="submission-member-meta">
                                                <div className="member-avatar-mini">
                                                    {submission.memberName ? submission.memberName[0] : "U"}
                                                </div>
                                                <div className="submission-header-info">
                                                    <strong>{submission.memberName}</strong>
                                                    <span className="submission-date">{submission.submittedAt}</span>
                                                </div>
                                            </div>

                                            {gradingId !== submission.submissionId && (
                                                <div className="submission-actions">
                                                    {submission.score !== undefined && submission.score !== null ? (
                                                        <>
                                                            <span className="submission-score-badge">
                                                                {submission.score}점
                                                            </span>
                                                            <button
                                                                onClick={() => handleStartGrade(submission)}
                                                                className="submission-edit-btn"
                                                            >
                                                                수정
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <button
                                                            onClick={() => handleStartGrade(submission)}
                                                            className="submission-grade-btn"
                                                        >
                                                            채점하기
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        <div
                                            className="submission-content-box markdown-body"
                                            dangerouslySetInnerHTML={renderMarkdown(submission.content || "*제출된 내용이 없습니다.*")}
                                        />

                                        {gradingId !== submission.submissionId && submission.feedback && (
                                            <div className="submission-feedback-box">
                                                <strong className="feedback-title">피드백</strong>
                                                <p className="feedback-text">{submission.feedback}</p>
                                            </div>
                                        )}

                                        {gradingId === submission.submissionId && (
                                            <div className="submission-grading-form">
                                                <div className="grading-score-row">
                                                    <label className="grading-label">점수:</label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="100"
                                                        value={scoreInput}
                                                        onChange={(e) => setScoreInput(e.target.value)}
                                                        placeholder="0-100"
                                                        className="grading-input"
                                                    />
                                                    <span className="grading-max-score">점 / 100점</span>
                                                </div>
                                                <div className="grading-feedback-row">
                                                    <label className="grading-label">피드백:</label>
                                                    <textarea
                                                        value={feedbackInput}
                                                        onChange={(e) => setFeedbackInput(e.target.value)}
                                                        placeholder="스터디원에게 전달할 피드백을 입력하세요."
                                                        rows={3}
                                                        className="grading-textarea"
                                                    />
                                                </div>
                                                <div className="grading-actions">
                                                    <button
                                                        onClick={handleCancelGrade}
                                                        disabled={isSubmitting}
                                                        className="grading-cancel-btn"
                                                    >
                                                        취소
                                                    </button>
                                                    <button
                                                        onClick={() => handleSubmitGrade(submission.submissionId)}
                                                        disabled={isSubmitting}
                                                        className="grading-save-btn"
                                                    >
                                                        {isSubmitting ? "저장 중..." : "저장"}
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                        </div>
                    </section>
                </div>

                <div className="submit-modal-footer">
                    <button className="modal-cancel-btn" onClick={onClose}>
                        닫기
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SubmissionListModal;
