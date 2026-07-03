import { useChat } from '../context/ChatContext';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import OnlineUsers from './OnlineUsers';

const TypingIndicator = () => {
  const { typingUsers, username } = useChat();
  const others = typingUsers.filter((u) => u !== username);

  if (others.length === 0) return null;

  const text =
    others.length === 1
      ? `${others[0]} is typing...`
      : `${others.slice(0, -1).join(', ')} and ${others[others.length - 1]} are typing...`;

  return (
    <div className="typing-indicator">
      <span className="typing-dots">
        <span />
        <span />
        <span />
      </span>
      {text}
    </div>
  );
};

const ChatRoom = () => {
  const { username, isConnected, error, leaveChat } = useChat();

  return (
    <div className="chat-layout">
      <OnlineUsers />

      <main className="chat-main">
        <header className="chat-header">
          <div className="header-info">
            <h1>ChaTify</h1>
            <span className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
              <span className="status-dot" />
              {isConnected ? 'Connected' : 'Reconnecting...'}
            </span>
          </div>
          <div className="header-actions">
            <span className="current-user">@{username}</span>
            <button className="btn btn-ghost" onClick={leaveChat}>
              Leave
            </button>
          </div>
        </header>

        {error && (
          <div className="error-toast">
            {error}
          </div>
        )}

        <MessageList />
        <TypingIndicator />
        <MessageInput />
      </main>
    </div>
  );
};

export default ChatRoom;
