import axios from 'axios';

// Build API base so it always includes the /api prefix.
// If VITE_API_URL includes a trailing slash or already ends with /api, handle safely.
const rawBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const API = rawBase.replace(/\/+$/, '') + '/api';

export async function getChatsForUser(userId){
  const res = await axios.get(`${API}/chat/user/${encodeURIComponent(userId)}`);
  return res.data;
}

export async function sendMessage(payload){
  const res = await axios.post(`${API}/chat/message`, payload);
  return res.data;
}