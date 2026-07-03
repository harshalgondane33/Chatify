const { createMessage, getMessages } = require('../services/messageService');

const sendMessage = async (req, res) => {
  try {
    const { username, content } = req.body;

    if (!username?.trim()) {
      return res.status(400).json({ success: false, error: 'Username is required' });
    }
    if (!content?.trim()) {
      return res.status(400).json({ success: false, error: 'Message content is required' });
    }

    const message = await createMessage(username.trim(), content.trim());

    res.status(201).json({
      success: true,
      data: message,
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ success: false, error: 'Failed to send message' });
  }
};

const fetchChatHistory = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 100, 500);
    const before = req.query.before;

    const messages = await getMessages(limit, before);

    res.json({
      success: true,
      data: messages,
      count: messages.length,
    });
  } catch (error) {
    console.error('Fetch history error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch chat history' });
  }
};

module.exports = { sendMessage, fetchChatHistory };
