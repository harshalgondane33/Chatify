import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { connectSocket, disconnectSocket, getSocket } from '../services/socket';
import { fetchChatHistory } from '../services/api';

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const [username, setUsername] = useState(() => localStorage.getItem('chatify_username') || '');
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const loadHistory = useCallback(async () => {
    setIsLoadingHistory(true);
    setError(null);
    try {
      const history = await fetchChatHistory();
      setMessages(history);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  const joinChat = useCallback(
    (name) => {
      const trimmed = name.trim();
      if (!trimmed) return;

      localStorage.setItem('chatify_username', trimmed);
      setUsername(trimmed);

      const socket = connectSocket();

      socket.emit('user:join', { username: trimmed });
    },
    []
  );

  const sendMessage = useCallback(
    (content) => {
      const socket = getSocket();
      if (!socket.connected || !content.trim()) return;

      socket.emit('message:send', { content: content.trim() });
      socket.emit('typing:stop');
    },
    []
  );

  const startTyping = useCallback(() => {
    const socket = getSocket();
    if (socket.connected) {
      socket.emit('typing:start');
    }
  }, []);

  const stopTyping = useCallback(() => {
    const socket = getSocket();
    if (socket.connected) {
      socket.emit('typing:stop');
    }
  }, []);

  const leaveChat = useCallback(() => {
    disconnectSocket();
    localStorage.removeItem('chatify_username');
    setUsername('');
    setOnlineUsers([]);
    setTypingUsers([]);
    setIsConnected(false);
  }, []);

  useEffect(() => {
    if (!username) return;

    const socket = connectSocket();

    const onConnect = () => {
      setIsConnected(true);
      setError(null);
      socket.emit('user:join', { username });
    };

    const onDisconnect = () => {
      setIsConnected(false);
    };

    const onConnectError = (err) => {
      setError(`Connection failed: ${err.message}`);
      setIsConnected(false);
    };

    const onNewMessage = (message) => {
      setMessages((prev) => {
        if (prev.some((m) => m._id === message._id)) return prev;
        return [...prev, message];
      });
    };

    const onUsersOnline = ({ users }) => {
      setOnlineUsers(users);
    };

    const onTypingStart = ({ username: typingUser }) => {
      setTypingUsers((prev) =>
        prev.includes(typingUser) ? prev : [...prev, typingUser]
      );
    };

    const onTypingStop = ({ username: typingUser }) => {
      setTypingUsers((prev) => prev.filter((u) => u !== typingUser));
    };

    const onSocketError = ({ message }) => {
      setError(message);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.on('message:new', onNewMessage);
    socket.on('users:online', onUsersOnline);
    socket.on('typing:start', onTypingStart);
    socket.on('typing:stop', onTypingStop);
    socket.on('error', onSocketError);

    loadHistory();

    if (socket.connected) {
      socket.emit('user:join', { username });
      setIsConnected(true);
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.off('message:new', onNewMessage);
      socket.off('users:online', onUsersOnline);
      socket.off('typing:start', onTypingStart);
      socket.off('typing:stop', onTypingStop);
      socket.off('error', onSocketError);
    };
  }, [username, loadHistory]);

  return (
    <ChatContext.Provider
      value={{
        username,
        messages,
        onlineUsers,
        typingUsers,
        isConnected,
        error,
        isLoadingHistory,
        joinChat,
        sendMessage,
        startTyping,
        stopTyping,
        leaveChat,
        loadHistory,
        setError,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
