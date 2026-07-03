const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const fetchChatHistory = async () => {
  const response = await fetch(`${API_URL}/api/messages`);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'Failed to fetch chat history');
  }

  const data = await response.json();
  return data.data;
};

export const sendMessageREST = async (username, content) => {
  const response = await fetch(`${API_URL}/api/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, content }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'Failed to send message');
  }

  const data = await response.json();
  return data.data;
};
