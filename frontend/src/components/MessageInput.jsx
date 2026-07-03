import { useState, useRef, useCallback } from 'react';
import { useChat } from '../context/ChatContext';

const TYPING_DEBOUNCE_MS = 1500;

const MessageInput = () => {
  const { sendMessage, startTyping, stopTyping, isConnected } = useChat();
  const [content, setContent] = useState('');
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  const handleTyping = useCallback(() => {
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      startTyping();
    }

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      stopTyping();
    }, TYPING_DEBOUNCE_MS);
  }, [startTyping, stopTyping]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim() || !isConnected) return;

    clearTimeout(typingTimeoutRef.current);
    isTypingRef.current = false;
    stopTyping();

    sendMessage(content);
    setContent('');
  };

  const handleChange = (e) => {
    setContent(e.target.value);
    if (e.target.value.trim()) {
      handleTyping();
    } else {
      clearTimeout(typingTimeoutRef.current);
      isTypingRef.current = false;
      stopTyping();
    }
  };

  return (
    <form className="message-input-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder={isConnected ? 'Type a message...' : 'Connecting...'}
        value={content}
        onChange={handleChange}
        disabled={!isConnected}
        maxLength={2000}
        className="message-input"
      />
      <button
        type="submit"
        className="btn btn-send"
        disabled={!isConnected || !content.trim()}
        aria-label="Send message"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="22" y1="2" x2="11" y2="13" />
          <polygon points="22 2 15 22 11 13 2 9 22 2" />
        </svg>
      </button>
    </form>
  );
};

export default MessageInput;
