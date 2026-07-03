const Message = require('../models/Message');

const createMessage = async (username, content) => {
  const message = await Message.create({ username, content, status: 'delivered' });
  return message;
};

const getMessages = async (limit = 100, before) => {
  const query = before ? { createdAt: { $lt: new Date(before) } } : {};
  const messages = await Message.find(query)
    .sort({ createdAt: 1 })
    .limit(limit)
    .lean();

  return messages;
};

const markAllDelivered = async () => {
  await Message.updateMany({ status: 'sent' }, { status: 'delivered' });
};

module.exports = { createMessage, getMessages, markAllDelivered };
