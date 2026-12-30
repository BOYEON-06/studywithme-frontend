import React, { useState } from "react";
import type { Study } from "../types/study";
import ConfirmModal from "./ConfirmModal";

type SidebarProps = {
    studies: Study[];
    selectedStudy: Study | null;
    loading: boolean;
    onSelectStudy: (study: Study) => void;
    onOpenCreateModal: () => void;
    onOpenJoinModal: () => void;
};

const Sidebar: React.FC<SidebarProps> = ({
    studies,
    selectedStudy,
    loading,
    onSelectStudy,
    onOpenCreateModal,
    onOpenJoinModal,
}) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const [showConfirm, setShowConfirm] = useState(false);
    const savedUser = sessionStorage.getItem("user");
    const user = savedUser ? JSON.parse(savedUser) : null;

    const handleLogoutClick = () => {
        setShowConfirm(true);
    };

    const handleConfirmLogout = () => {
        sessionStorage.removeItem("user");
        window.location.href = "/";
    };

    const handleCancelLogout = () => {
        setShowConfirm(false);
    };

    return (
        <aside className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
            <div>
                <div className="sidebar-top">
                    <div className="sidebar-header">
                        {sidebarOpen && (
                            <div className="workspace-brand">
                                <span className="workspace-logo">S</span>
                                <h2 className="workspace-title">
                                    StudyWithMe
                                </h2>
                            </div>
                        )}

                        <button
                            className="toggle-btn"
                            onClick={() =>
                                setSidebarOpen(!sidebarOpen)
                            }
                            aria-label={sidebarOpen ? "사이드바 접기" : "사이드바 펼치기"}
                            title={sidebarOpen ? "사이드바 접기" : "사이드바 펼치기"}
                        >
                            {sidebarOpen ? (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M15 18l-6-6 6-6" />
                                </svg>
                            ) : (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M9 18l6-6-6-6" />
                                </svg>
                            )}
                        </button>
                    </div>

                    {sidebarOpen && (
                        <div className="sidebar-user-card">
                            <div className="user-avatar">
                                {user?.name
                                    ? user.name[0]
                                    : "U"}
                            </div>

                            <div className="user-info">
                                <p className="user-name">
                                    {user?.name || "사용자"}
                                </p>

                                <span className="user-role">
                                    내 프로필
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                <div className="sidebar-section">
                    {sidebarOpen && (
                        <p className="section-label">
                            내 스터디
                        </p>
                    )}

                    <div className="study-list">
                        {loading && sidebarOpen && (
                            <p className="study-empty-text">
                                스터디 목록 불러오는 중...
                            </p>
                        )}

                        {!loading &&
                            studies.length === 0 &&
                            sidebarOpen && (
                                <p className="study-empty-text">
                                    아직 참여 중인 스터디가 없습니다.
                                </p>
                            )}

                        {!loading &&
                            studies.map((study) => (
                                <button
                                    key={study.id}
                                    className={`study-item ${selectedStudy?.id ===
                                        study.id
                                        ? "active"
                                        : ""
                                        }`}
                                    onClick={() =>
                                        onSelectStudy(study)
                                    }
                                    title={!sidebarOpen ? study.name : undefined}
                                >
                                    <span className="study-icon">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                                            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                                        </svg>
                                    </span>

                                    {sidebarOpen && (
                                        <span className="study-meta">
                                            <span className="study-name">
                                                {study.name}
                                            </span>

                                            <span className="study-role">
                                                {study.role}
                                            </span>
                                        </span>
                                    )}
                                </button>
                            ))}
                    </div>
                </div>

                <div className="sidebar-section sidebar-actions">
                    <button
                        className="action-btn primary"
                        onClick={onOpenCreateModal}
                        title={!sidebarOpen ? "스터디 생성" : undefined}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>

                        {sidebarOpen && (
                            <span>스터디 생성</span>
                        )}
                    </button>

                    <button
                        className="action-btn secondary"
                        onClick={onOpenJoinModal}
                        title={!sidebarOpen ? "스터디 참여" : undefined}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                            <polyline points="10 17 15 12 10 7" />
                            <line x1="15" y1="12" x2="3" y2="12" />
                        </svg>

                        {sidebarOpen && (
                            <span>스터디 참여</span>
                        )}
                    </button>
                </div>
            </div>

            <div className="sidebar-bottom">
                <button
                    className="bottom-link"
                    onClick={handleLogoutClick}
                    title={!sidebarOpen ? "로그아웃" : undefined}
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>

                    {sidebarOpen && <span>로그아웃</span>}
                </button>

                <button
                    className="bottom-link"
                    title={!sidebarOpen ? "설정" : undefined}
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                    </svg>

                    {sidebarOpen && <span>설정</span>}
                </button>
            </div>

            {showConfirm && (
                <ConfirmModal
                    message="로그아웃 하시겠습니까?"
                    onConfirm={handleConfirmLogout}
                    onCancel={handleCancelLogout}
                />
            )}
        </aside>
    );
};

export default Sidebar;
