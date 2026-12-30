import React, { useEffect } from "react";

type ToastProps = {
    message: string;
    onClose: () => void;
    duration?: number;
};

const Toast: React.FC<ToastProps> = ({ message, onClose, duration = 3000 }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, duration);

        return () => clearTimeout(timer);
    }, [onClose, duration]);

    return (
        <div className="custom-toast" role="status" aria-live="polite">
            <span className="toast-icon" aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                </svg>
            </span>
            <span className="toast-message">{message}</span>
        </div>
    );
};

export default Toast;
