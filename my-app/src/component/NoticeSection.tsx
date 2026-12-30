import React from "react";

type NoticeSectionProps = {
    notices: string[];
};

const NoticeSection: React.FC<NoticeSectionProps> = ({ notices }) => {
    return (
        <div className="content-card">
            <div className="card-title-row">
                <h3>공지사항</h3>
            </div>

            <ul className="notice-list">
                {notices.map((notice, index) => (
                    <li className="notice-item" key={index}>
                        <span className="notice-dot" aria-hidden="true" />
                        <span>{notice}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default NoticeSection;
