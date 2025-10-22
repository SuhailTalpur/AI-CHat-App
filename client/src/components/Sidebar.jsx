import React from 'react';
import { UserButton } from "@clerk/clerk-react";

export default function Sidebar({ chats, onNew, onSelect, user, loading = false }) {
  // Only render for authenticated user
  if (!user) return null;

  return (
    <aside className="w-72 bg-gray-900 text-white p-4 border-r border-gray-400">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold">Chats</h2>
        <button
          onClick={onNew}
          className={`px-2 py-1 bg-black text-white rounded hover:bg-black/50 transition cursor-pointer ${loading ? 'opacity-50 pointer-events-none' : ''}`}
          aria-disabled={loading}
        >
          New
        </button>
      </div>

      <div className="space-y-2 overflow-y-auto h-[80vh]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-8">
            <svg className="w-8 h-8 text-white animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
            </svg>
            <div className="text-sm text-gray-400 mt-2">Loading chats…</div>
          </div>
        ) : (
          <>
            {(!chats || chats.length === 0) && <div className="text-sm text-gray-500">No chats yet</div>}
            {chats && chats.map(chat => (
              <div key={chat._id} onClick={() => onSelect(chat)} className="p-2 bg-gray-800 hover:bg-gray-700 transform transition rounded shadow-sm cursor-pointer">
                <div className="text-sm font-medium">{chat.title || 'Untitled'}</div>
              </div>
            ))}
          </>
        )}
      </div>

      <div className="mt-4 flex gap-2 items-center">
        <UserButton afterSignOutUrl="/" />
        <div className="font-medium text-sm">
          {user?.fullName || user?.primaryEmailAddress?.emailAddress || user?.id}
        </div>
      </div>
    </aside>
  );
}