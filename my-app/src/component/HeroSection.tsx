import React from "react";
import type { Study } from "../types/study";
import type { Todo } from "../types/todo";

type HeroSectionProps = {
    selectedStudy: Study | null;
    assignmentCount: number;
    todos: Todo[];
    onCopyInviteCode: () => void;
    onOpenManageMembers: () => void;
    onDeleteStudy: () => void;
};

const HeroSection: React.FC<HeroSectionProps> = ({
    selectedStudy,
    assignmentCount,
    todos,
    onCopyInviteCode,
    onOpenManageMembers,
    onDeleteStudy,
}) => {
    return (
        <section className="hero-card">
            <div className="hero-left">
                <div>
                    <div className="hero-header">
                        <span className="hero-badge">
                            {selectedStudy ? `${selectedStudy.role} 모드` : "스터디 없음"}
                        </span>
                        {selectedStudy?.role === "스터디장" && (
                            <button
                                className="delete-study-btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteStudy();
                                }}
                            >
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="3 6 5 6 21 6" />
                                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                    <path d="M10 11v6" />
                                    <path d="M14 11v6" />
                                </svg>
                                스터디 삭제
                            </button>
                        )}
                    </div>

                    <h2>
                        {selectedStudy
                            ? (selectedStudy.description || "등록된 스터디 설명이 없습니다.")
                            : "왼쪽에서 스터디를 생성하거나 참여하세요"}
                    </h2>

                    {!selectedStudy && (
                        <p className="hero-description">
                            AI 자동 퀴즈, 과제 분석, 팀 프로젝트 진행률 확인까지. 스터디 운영에 필요한 정보를 한 화면에서 빠르게 확인할 수 있습니다.
                        </p>
                    )}
                </div>

                <div className="hero-summary">
                    <div className="summary-box">
                        <h3>
                            {selectedStudy ? `${selectedStudy.participants?.length || 0}명` : "0명"}
                        </h3>

                        <p>참여 인원</p>

                        {selectedStudy?.role === "스터디장" && (
                            <button
                                className="manage-members-badge-btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenManageMembers();
                                }}
                                title="스터디원 관리"
                            >
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="3" />
                                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                                </svg>
                                관리
                            </button>
                        )}
                    </div>

                    <div className="summary-box">
                        <h3>
                            {selectedStudy ? `${assignmentCount}개` : "0개"}
                        </h3>

                        <p>진행중 과제</p>
                    </div>

                    <div
                        className={`summary-box ${selectedStudy ? "clickable" : ""}`}
                        onClick={onCopyInviteCode}
                        title={selectedStudy ? "클릭하여 초대코드 복사" : ""}
                    >
                        <h3>
                            {selectedStudy?.inviteCode || "-"}
                        </h3>

                        <p>초대코드 {selectedStudy ? "(클릭하여 복사)" : ""}</p>
                    </div>
                </div>
            </div>

            <div className="hero-right">
                <div className="hero-todo-card">
                    <div className="hero-todo-header">
                        <h3 className="hero-todo-title">TO DO LIST</h3>
                    </div>

                    <div className="todo-list">
                        {!selectedStudy ? (
                            <p className="hero-todo-empty">
                                스터디를 선택하세요.
                            </p>
                        ) : todos.length === 0 ? (
                            <p className="hero-todo-empty">
                                등록된 할 일이 없습니다.
                            </p>
                        ) : (
                            todos.map((todo) => (
                                <label className="hero-todo-item" key={todo.id}>
                                    <input type="checkbox" checked={todo.checked} readOnly />
                                    <span className={todo.checked ? "checked" : ""}>
                                        {todo.text}
                                    </span>
                                </label>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
