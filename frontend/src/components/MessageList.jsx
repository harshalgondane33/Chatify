import { useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import MessageBubble from './MessageBubble';

const MessageList = () => {
  const { messages, username, isLoadingHistory } = useChat();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (isLoadingHistory) {
    return (
      <div className="message-list loading">
        <p>Loading chat history...</p>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="message-list empty">
        <p>No messages yet. Say hello! 👋</p>
      </div>
    );
  }

  return (
    <div className="message-list">
      {messages.map((message) => (
        <MessageBubble
          key={message._id}
          message={message}
          isOwn={message.username === username}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;
