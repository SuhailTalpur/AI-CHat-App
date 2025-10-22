// Responsible for handling chat creation / continuation and calling Gemini
const axios = require('axios');
const Chat = require('../models/Chat');
require('dotenv').config();

const GEMINI_KEY = process.env.GEMINI_API_KEY;

async function callGemini(prompt) {
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
  const body = { contents: [{ parts: [{ text: String(prompt) }] }] };
  const headers = {
    'x-goog-api-key': GEMINI_KEY,
    'Content-Type': 'application/json'
  };

  try {
    const resp = await axios.post(url, body, { headers });
    return resp.data; // return full Gemini response object
  } catch (err) {
    console.error('Gemini error:', err.response?.data || err.message);
    throw err;
  }
}

exports.createMessage = async (req, res) => {
  try {
    const { userId, chatId, prompt } = req.body;
    if (!userId || !prompt) return res.status(400).json({ error: 'userId and prompt required' });

    // find existing chat or create
    let chat;
    if (chatId) chat = await Chat.findById(chatId);
    if (!chat) {
      chat = new Chat({ userId, messages: [], title: prompt.slice(0,30) || 'Chat' });
    }

    // push user message
    chat.messages.push({ role: 'user', text: prompt });
    await chat.save();

    // call Gemini (returns full response)
    const geminiResp = await callGemini(prompt);

    // choose a display text from common response shapes
    const displayText =
      geminiResp?.candidates?.[0]?.content?.parts?.[0]?.text ||
      geminiResp?.candidates?.[0]?.output ||
      geminiResp?.response?.content?.[0] ||
      (Array.isArray(geminiResp?.candidates) && geminiResp.candidates[0]?.content?.parts ? geminiResp.candidates[0].content.parts.map(p=>p.text).join(' ') : null) ||
      JSON.stringify(geminiResp);

    // push AI message with raw Gemini response attached
    chat.messages.push({ role: 'ai', text: displayText, meta: geminiResp });
    await chat.save();

    return res.json({ chat });
  } catch (err) {
    console.error(err?.response?.data || err);
    return res.status(500).json({ error: 'Server error', details: err?.response?.data || err?.message || err });
  }
};

exports.getChatsForUser = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ error: 'userId required' });
    const chats = await Chat.find({ userId }).sort({ createdAt: -1 }).limit(50);
    res.json({ chats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};