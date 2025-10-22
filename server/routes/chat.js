const express = require('express');
const router = express.Router();
const controller = require('../controllers/geminiController');

router.post('/message', controller.createMessage);
router.get('/user/:userId', controller.getChatsForUser);

module.exports = router;