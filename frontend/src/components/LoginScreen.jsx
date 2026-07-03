import { useState } from 'react';
import { useChat } from '../context/ChatContext';

const LoginScreen = () => {
  const { joinChat, error, setError } = useChat();
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setError(null);
    joinChat(input);
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-logo">
          <span className="logo-icon">💬</span>
          <h1>ChaTify</h1>
        </div>
        <p className="login-subtitle">Real-time chat. Enter a username to join.</p>

        <form onSubmit={handleSubmit} className="login-form">
          <input
            type="text"
            placeholder="Your username"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={50}
            autoFocus
            className="login-input"
          />
          <button type="submit" className="btn btn-primary" disabled={!input.trim()}>
            Join Chat
          </button>
        </form>

        {error && <p className="error-banner">{error}</p>}
      </div>
    </div>
  );
};

export default LoginScreen;
