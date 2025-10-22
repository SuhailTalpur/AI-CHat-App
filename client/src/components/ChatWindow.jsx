import React, { useEffect, useRef, useState } from 'react';
import { BsSendFill } from "react-icons/bs";

export default function ChatWindow({ chat, onSend, user }){
  if (!user) return null;

  const [text, setText] = useState('');
  const [openMetaIndex, setOpenMetaIndex] = useState(null);
  const [isTyping, setIsTyping] = useState(false);

  // Local messages for optimistic UI (starts from prop `chat.messages`)
  const [localMessages, setLocalMessages] = useState(chat?.messages || []);

  // keep ref to messages container to scroll
  const messagesRef = useRef(null);

  // sync localMessages whenever chat prop changes (parent authoritative source)
  useEffect(() => {
    setLocalMessages(chat?.messages || []);
  }, [chat?.messages]);

  // auto-scroll to bottom whenever messages or typing changes
  useEffect(() => {
    const el = messagesRef.current;
    if (!el) return;
    // scroll to bottom smoothly
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [localMessages.length, isTyping]);

  const submit = async () => {
    if (!text.trim()) return;

    // create optimistic message
    const optimistic = {
      role: 'user',
      text: text.trim(),
      // unique temp id so we can identify it if needed
      _optimisticId: `o_${Date.now()}_${Math.random().toString(36).slice(2,8)}`
    };

    // show immediately
    setLocalMessages(prev => [...prev, optimistic]);

    // clear input immediately
    const toSend = text.trim();
    setText('');
    setIsTyping(true);

    try {
      // call parent handler (await so isTyping can be toggled correctly)
      // parent should update `chat` prop with real messages when done
      await onSend(toSend);
    } catch (err) {
      // optionally show error bubble or remove optimistic message
      // For now remove optimistic message on error and rethrow/log
      setLocalMessages(prev => prev.filter(m => m._optimisticId !== optimistic._optimisticId));
      console.error('send failed', err);
    } finally {
      setIsTyping(false);
    }
  };

  const toggleMeta = (i) => setOpenMetaIndex(openMetaIndex === i ? null : i);

  // render source is localMessages (optimistic + synced)
  const messages = localMessages;

  return (
    <main className="flex-1 p-6 flex flex-col">
      {/* local styles for typing dots and hidden scrollbar */}
      <style>{`
        .typing-dots { display:flex; align-items:center; gap:6px; }
        .typing-dots .dot {
          width:8px; height:8px; border-radius:999px; background:rgba(255,255,255,0.9);
          opacity:0.25; animation: blink 1.2s infinite;
        }
        .typing-dots .dot:nth-child(1){ animation-delay: 0s; }
        .typing-dots .dot:nth-child(2){ animation-delay: 0.18s; }
        .typing-dots .dot:nth-child(3){ animation-delay: 0.36s; }
        @keyframes blink {
          0% { opacity: 0.25; transform: translateY(0); }
          40% { opacity: 1; transform: translateY(-4px); }
          100% { opacity: 0.25; transform: translateY(0); }
        }

        /* hide scrollbar while preserving scrollability */
        .messages {
          overflow-y: auto;
          -ms-overflow-style: none; /* IE and Edge */
          scrollbar-width: none; /* Firefox */
        }
        .messages::-webkit-scrollbar {
          display: none; /* Chrome, Safari, Opera */
          width: 0;
          height: 0;
        }
      `}</style>

      {/* Messages container */}
      <div ref={messagesRef} className="flex-1 messages space-y-4">
        {/* Show centered helper text when there are no messages */}
        {(!messages || messages.length === 0) && (
          <div className="flex flex-1 items-center justify-center h-full">
            <h1 className="text-white text-4xl text-center">How Can I Help You...</h1>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={m._optimisticId ?? i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[70%] p-3 rounded-xl ${m.role === 'user' ? 'bg-gray-700 text-white rounded-br-none' : 'bg-gray-800 text-white rounded-bl-none'}`}>
              <div>{m.text}</div>

              {/* show raw Gemini JSON if present */}
              {m.meta && (
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => toggleMeta(i)}
                    className="text-xs text-gray-400 underline"
                  >
                    {openMetaIndex === i ? 'Hide raw response' : 'View raw response'}
                  </button>
                  {openMetaIndex === i && (
                    <pre className="mt-2 bg-black text-white p-2 text-xs rounded max-h-64 overflow-auto">
                      {JSON.stringify(m.meta, null, 2)}
                    </pre>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Typing indicator bubble */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="max-w-[60%] p-3 rounded-xl bg-gray-800 text-white rounded-bl-none">
              <div className="typing-dots" aria-live="polite" aria-label="AI is typing">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="mt-4 flex items-center gap-2">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') submit(); }}
          className="flex-1 p-3 rounded-full border border-gray-600 bg-black/40 text-white"
          placeholder="Type a prompt..."
        />
        <button
          onClick={submit}
          className="p-3 bg-black text-white rounded-full hover:bg-gray-800 transition cursor-pointer"
          aria-disabled={isTyping}
        >
          <BsSendFill size={20} />
        </button>
      </div>
    </main>
  );
}
