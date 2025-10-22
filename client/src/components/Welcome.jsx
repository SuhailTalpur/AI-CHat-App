import React from 'react';
import { SignInButton } from '@clerk/clerk-react';

export default function Welcome() {
  return (

    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-gray-800 to-black text-white">
      <div className="max-w-md w-full p-8 text-center">
        <h1 className="text-6xl font-semibold mb-4">The Future is Human{" "}
          <span className="text-blue-400 font-semibold neon-glow">AI</span>
          <style>{`
  .neon-glow {
    text-shadow: 0 0 5px #3b82f6, 0 0 3px #3b82f6, 0 0 8px #3b82f6, 0 0 25px #3b82f6;
  }
`}</style>
        </h1>
        <p className="text-sm text-gray-300 mb-6">Sign in to start chatting with the AI</p>
        <div className="flex justify-center">
          <SignInButton>
            <button className="px-6 py-2 bg-slate-100 rounded-full text-black font-medium hover:bg-black/80 hover:text-white cursor-pointer transform transition ease-in-out">Sign in</button>
          </SignInButton>
        </div>
      </div>
    </div>
  );
}