import React, { useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { getChatHistory, type ChatMessageItem } from "../api/chatAPI";
import type { Study } from "../types/study";

type ChatPanelProps = {
    selectedStudy: Study;
    onClose: () => void;
};

const ChatPanel: React.FC<ChatPanelProps> = ({ selectedStudy, onClose }) => {
    const [messages, setMessages] = useState<ChatMessageItem[]>([]);
    const [inputText, setInputText] = useState("");
    const [connected, setConnected] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const stompClientRef = useRef<Client | null>(null);

    const getMyName = () => {
        const savedUser = sessionStorage.getItem("user");
        if (savedUser) {
            try {
                return JSON.parse(savedUser).name || "알 수 없는 사용자";
            } catch {
                return "알 수 없는 사용자";
            }
        }
        return "알 수 없는 사용자";
    };
    const userName = getMyName();

    // 스크롤 맨 아래로 이동
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // 1. 이전 채팅 내역 가져오기
    const fetchHistory = async () => {
        try {
            const history = await getChatHistory(selectedStudy.id);
            setMessages(history);
            setTimeout(scrollToBottom, 100);
        } catch (error) {
            console.error("이전 채팅을 불러오지 못했습니다.", error);
        }
    };

    useEffect(() => {
        fetchHistory();

        // 2. 웹소켓 STOMP 클라이언트 생성 및 활성화
        const client = new Client({
            webSocketFactory: () => new SockJS("http://localhost:9090/ws-stomp"),
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
            debug: (str) => {
                console.log("[STOMP Debug]", str);
            },
            onConnect: () => {
                console.log("STOMP Connected!");
                setConnected(true);
                // 스터디별 채널 구독
                client.subscribe(`/topic/study/${selectedStudy.id}`, (message) => {
                    const receivedMsg: ChatMessageItem = JSON.parse(message.body);
                    setMessages((prev) => {
                        // 중복 메시지 방지
                        if (prev.some((m) => m.id === receivedMsg.id)) {
                            return prev;
                        }
                        return [...prev, receivedMsg];
                    });
                    setTimeout(scrollToBottom, 50);
                });
            },
            onDisconnect: () => {
                console.log("STOMP Disconnected");
                setConnected(false);
            },
            onStompError: (frame) => {
                console.error("STOMP 오류 발생:", frame.headers["message"]);
            },
        });

        stompClientRef.current = client;
        client.activate();

        // 언마운트 및 스터디 변경 시 소켓 리소스 해제
        return () => {
            if (stompClientRef.current) {
                stompClientRef.current.deactivate();
            }
        };
    }, [selectedStudy.id]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = () => {
        if (!inputText.trim()) return;
        if (!stompClientRef.current || !connected) {
            alert("서버와 연결이 원활하지 않습니다.");
            return;
        }

        // 메시지 발행 (Publish)
        stompClientRef.current.publish({
            destination: `/app/chat/${selectedStudy.id}`,
            body: JSON.stringify({
                sender: userName,
                message: inputText.trim(),
            }),
        });

        setInputText("");
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === "Enter") {
            handleSend();
        }
    };

    // 타임스탬프 이쁘게 변환
    const formatTime = (isoString: string) => {
        try {
            const date = new Date(isoString);
            return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        } catch {
            return isoString;
        }
    };

    return (
        <>
            <style>{`
                .chat-sidebar {
                    position: fixed;
                    top: 0;
                    right: 0;
                    width: 380px;
                    height: 100vh;
                    background: var(--bg-surface);
                    box-shadow: var(--shadow-modal);
                    z-index: 1000;
                    display: flex;
                    flex-direction: column;
                    border-left: 1px solid var(--border-default);
                    animation: slideIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }

                @keyframes slideIn {
                    from { transform: translateX(100%); }
                    to { transform: translateX(0); }
                }

                .chat-header {
                    padding: 18px 20px;
                    border-bottom: 1px solid var(--border-default);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: var(--bg-surface);
                }

                .chat-header h2 {
                    font-size: var(--text-h3);
                    margin: 0;
                    color: var(--text-primary);
                    font-weight: 600;
                    letter-spacing: -0.015em;
                }

                .chat-connection-text {
                    display: flex;
                    align-items: center;
                    font-size: var(--text-caption);
                    margin: 4px 0 0 0;
                    color: var(--text-muted);
                    font-weight: 500;
                }

                .close-chat-btn {
                    width: 32px;
                    height: 32px;
                    border-radius: var(--radius-lg);
                    background: transparent;
                    border: none;
                    font-size: 20px;
                    cursor: pointer;
                    color: var(--text-muted);
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    transition: background var(--transition-fast), color var(--transition-fast);
                }

                .close-chat-btn:hover {
                    background: var(--bg-subtle);
                    color: var(--text-primary);
                }

                .chat-messages {
                    flex: 1;
                    overflow-y: auto;
                    padding: 20px;
                    background: var(--bg-canvas);
                    display: flex;
                    flex-direction: column;
                    gap: 14px;
                }

                .message-row {
                    display: flex;
                    gap: 10px;
                    align-items: flex-start;
                    max-width: 85%;
                }

                .message-row.mine {
                    align-self: flex-end;
                    flex-direction: row-reverse;
                }

                .message-row.others {
                    align-self: flex-start;
                }

                .sender-avatar {
                    width: 30px;
                    height: 30px;
                    border-radius: var(--radius-full);
                    background: var(--bg-dark-surface);
                    color: #ffffff;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    font-size: var(--text-caption);
                    font-weight: 600;
                    flex-shrink: 0;
                }

                .message-bubble-wrapper {
                    display: flex;
                    flex-direction: column;
                }

                .message-row.mine .message-bubble-wrapper {
                    align-items: flex-end;
                }

                .message-row.others .message-bubble-wrapper {
                    align-items: flex-start;
                }

                .message-sender {
                    font-size: var(--text-caption);
                    color: var(--text-secondary);
                    margin-bottom: 4px;
                    font-weight: 600;
                }

                .message-bubble {
                    padding: 10px 14px;
                    border-radius: var(--radius-xl);
                    font-size: var(--text-body);
                    line-height: 1.5;
                    word-break: break-word;
                    font-weight: 400;
                }

                .message-row.mine .message-bubble {
                    background: var(--color-primary);
                    color: #ffffff;
                    border-top-right-radius: 4px;
                }

                .message-row.others .message-bubble {
                    background: var(--bg-surface);
                    color: var(--text-primary);
                    border-top-left-radius: 4px;
                    border: 1px solid var(--border-default);
                    box-shadow: var(--shadow-card);
                }

                .message-meta {
                    font-size: 11px;
                    color: var(--text-muted);
                    margin-top: 4px;
                    font-weight: 500;
                }

                .chat-input-bar {
                    padding: 14px 16px;
                    border-top: 1px solid var(--border-default);
                    background: var(--bg-surface);
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .chat-input {
                    flex: 1;
                    height: 40px;
                    padding: 0 14px;
                    border: 1px solid var(--border-default);
                    border-radius: var(--radius-lg);
                    font-size: var(--text-body);
                    background: var(--bg-canvas);
                    color: var(--text-primary);
                    outline: none;
                    transition: border-color var(--transition-fast), box-shadow var(--transition-fast), background var(--transition-fast);
                }

                .chat-input::placeholder {
                    color: var(--text-muted);
                }

                .chat-input:focus {
                    background: var(--bg-surface);
                    border-color: var(--color-primary);
                    box-shadow: var(--focus-ring);
                }

                .chat-input:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .chat-send-btn {
                    width: 40px;
                    height: 40px;
                    border-radius: var(--radius-lg);
                    background: var(--color-primary);
                    color: #ffffff;
                    border: none;
                    cursor: pointer;
                    display: inline-flex;
                    justify-content: center;
                    align-items: center;
                    flex-shrink: 0;
                    transition: background var(--transition-fast), transform var(--transition-fast);
                }

                .chat-send-btn:hover:not(:disabled) {
                    background: var(--color-primary-hover);
                }

                .chat-send-btn:active:not(:disabled) {
                    transform: scale(0.96);
                }

                .chat-send-btn:disabled {
                    background: var(--bg-subtle);
                    color: var(--text-muted);
                    cursor: not-allowed;
                }

                .connection-status {
                    display: inline-block;
                    width: 7px;
                    height: 7px;
                    border-radius: var(--radius-full);
                    margin-right: 6px;
                }

                .connection-status.online {
                    background-color: var(--color-success);
                    box-shadow: 0 0 0 0 rgba(21, 128, 61, 0.5);
                    animation: pulseOnline 1.8s infinite;
                }

                .connection-status.offline {
                    background-color: var(--color-danger-solid);
                }

                @keyframes pulseOnline {
                    0% {
                        transform: scale(0.95);
                        box-shadow: 0 0 0 0 rgba(21, 128, 61, 0.5);
                    }
                    70% {
                        transform: scale(1);
                        box-shadow: 0 0 0 5px rgba(21, 128, 61, 0);
                    }
                    100% {
                        transform: scale(0.95);
                        box-shadow: 0 0 0 0 rgba(21, 128, 61, 0);
                    }
                }
            `}</style>

            <div className="chat-sidebar" onClick={(e) => e.stopPropagation()}>
                <div className="chat-header">
                    <div>
                        <h2>{selectedStudy.name} 대화방</h2>
                        <p className="chat-connection-text">
                            <span className={`connection-status ${connected ? "online" : "offline"}`} />
                            {connected ? "실시간 연결됨" : "연결 시도 중..."}
                        </p>
                    </div>
                    <button className="close-chat-btn" onClick={onClose} aria-label="채팅 닫기">
                        ×
                    </button>
                </div>

                <div className="chat-messages">
                    {messages.map((msg) => {
                        const isMine = msg.sender === userName;
                        return (
                            <div
                                key={msg.id}
                                className={`message-row ${isMine ? "mine" : "others"}`}
                            >
                                {!isMine && (
                                    <div className="sender-avatar">
                                        {msg.sender ? msg.sender[0] : "U"}
                                    </div>
                                )}
                                <div className="message-bubble-wrapper">
                                    {!isMine && <span className="message-sender">{msg.sender}</span>}
                                    <div className="message-bubble">{msg.message}</div>
                                    <span className="message-meta">{formatTime(msg.timestamp)}</span>
                                </div>
                            </div>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>

                <div className="chat-input-bar">
                    <input
                        type="text"
                        className="chat-input"
                        placeholder="메시지를 입력하세요..."
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={!connected}
                    />
                    <button className="chat-send-btn" onClick={handleSend} disabled={!connected} aria-label="메시지 전송">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="22" y1="2" x2="11" y2="13" />
                            <polygon points="22 2 15 22 11 13 2 9 22 2" />
                        </svg>
                    </button>
                </div>
            </div>
        </>
    );
};

export default ChatPanel;
