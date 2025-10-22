import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import Welcome from './components/Welcome';
import { getChatsForUser, sendMessage } from './services/api';
import { useUser } from '@clerk/clerk-react';
import { ClipLoader } from 'react-spinners'; // ✅ Spinner import

export default function App() {
  const { user, isLoaded } = useUser(); // ✅ use isLoaded to detect loading state
  const userId = user?.id;
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);

  const [loadingChats, setLoadingChats] = useState(false);

  useEffect(() => {
    if (!userId) return;
    setLoadingChats(true);
    getChatsForUser(userId)
      .then(r => setChats(r.chats || []))
      .finally(() => setLoadingChats(false));
  }, [userId]);

  const createNew = () => setActiveChat(null);

  const handleSend = async (prompt) => {
    const payload = { userId, chatId: activeChat?._id, prompt };
    const res = await sendMessage(payload);
    const updatedChat = res.chat;

    setChats(prev => {
      const others = prev.filter(c => c._id !== updatedChat._id);
      return [updatedChat, ...others];
    });
    setActiveChat(updatedChat);
  };

  // ✅ Show spinner while Clerk is checking authentication
  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-black">
        <div className="flex flex-col items-center gap-4">
          <ClipLoader color="#ffffff" size={60} />
          <p className="text-gray-300 text-lg">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // If user not signed in, show Welcome
  if (!user) return <Welcome />;

  // If user is signed in but chats are loading
  if (loadingChats) {
    return (
      <div className="flex h-screen items-center justify-center bg-black">
        <div className="flex flex-col items-center gap-4">
          <ClipLoader color="#ffffff" size={50} />
          <p className="text-gray-300 text-lg">Loading your chats...</p>
        </div>
      </div>
    );
  }

  // Normal render
  return (
    <div className="h-screen flex">
      <Sidebar chats={chats} onNew={createNew} onSelect={c => setActiveChat(c)} user={user} />
      <ChatWindow chat={activeChat} onSend={handleSend} user={user} />
    </div>
  );
}
