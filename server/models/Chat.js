const mongoose = require('mongoose');


const MessageSchema = new mongoose.Schema({
role: { type: String, enum: ['user','ai'], required: true },
text: { type: String, required: true },
createdAt: { type: Date, default: Date.now }
});


const ChatSchema = new mongoose.Schema({
userId: { type: String, required: true }, // Clerk user id
title: { type: String, default: 'New chat' },
messages: [MessageSchema],
createdAt: { type: Date, default: Date.now }
});


module.exports = mongoose.model('Chat', ChatSchema);