import React from "react";
import { createPortal } from "react-dom";

type ConfirmModalProps = {
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
};

const ConfirmModal: React.FC<ConfirmModalProps> = ({ message, onConfirm, onCancel }) => {
    return createPortal(
        <div className="modal-overlay" onClick={onCancel}>
            <div className="study-modal confirm-modal" onClick={(e) => e.stopPropagation()}>
                <div className="confirm-modal-content">
                    <span className="confirm-icon-wrapper" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                            <line x1="12" y1="9" x2="12" y2="13" />
                            <line x1="12" y1="17" x2="12.01" y2="17" />
                        </svg>
                    </span>
                    <p className="confirm-message">{message}</p>
                </div>
                <div className="modal-actions confirm-actions">
                    <button className="modal-cancel-btn confirm-btn-cancel" onClick={onCancel}>
                        취소
                    </button>
                    <button className="modal-submit-btn confirm-btn-confirm" onClick={onConfirm}>
                        확인
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default ConfirmModal;
