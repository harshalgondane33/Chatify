import { formatTimestamp, getInitials, getAvatarColor } from '../utils/helpers';

const MessageBubble = ({ message, isOwn }) => {
  return (
    <div className={`message-row ${isOwn ? 'own' : 'other'}`}>
      {!isOwn && (
        <div
          className="avatar"
          style={{ backgroundColor: getAvatarColor(message.username) }}
        >
          {getInitials(message.username)}
        </div>
      )}
      <div className="message-content">
        {!isOwn && <span className="message-author">{message.username}</span>}
        <div className={`message-bubble ${isOwn ? 'own' : 'other'}`}>
          <p>{message.content}</p>
        </div>
        <div className="message-meta">
          <span className="message-time">{formatTimestamp(message.createdAt)}</span>
          {isOwn && (
            <span className={`message-status ${message.status}`}>
              {message.status === 'delivered' ? '✓✓' : '✓'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
