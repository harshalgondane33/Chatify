const express = require('express');
const { sendMessage, fetchChatHistory } = require('../controllers/messageController');

const router = express.Router();

router.post('/', sendMessage);
router.get('/', fetchChatHistory);

module.exports = router;
