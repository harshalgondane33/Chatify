import { useChat } from '../context/ChatContext';
import { getInitials, getAvatarColor } from '../utils/helpers';

const OnlineUsers = () => {
  const { onlineUsers, username } = useChat();

  return (
    <aside className="online-sidebar">
      <h3 className="sidebar-title">
        Online
        <span className="online-count">{onlineUsers.length}</span>
      </h3>
      <ul className="online-list">
        {onlineUsers.map((user) => (
          <li key={user} className={`online-user ${user === username ? 'self' : ''}`}>
            <div
              className="avatar avatar-sm"
              style={{ backgroundColor: getAvatarColor(user) }}
            >
              {getInitials(user)}
            </div>
            <span className="online-name">
              {user}
              {user === username && ' (you)'}
            </span>
            <span className="status-dot online" />
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default OnlineUsers;
