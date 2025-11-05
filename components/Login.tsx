import React, { useState } from 'react';

interface LoginProps {
  onLogin: (name: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onLogin(inputValue.trim());
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-gradient-to-br from-gray-900 via-indigo-900 to-purple-900 font-sans flex flex-col items-center justify-center p-4">
      <div className="text-center animate-fade-in-up">
        <header className="text-center mb-8">
          <h1 className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-yellow-500 tracking-tight">Tambola King</h1>
          <p className="text-indigo-300 text-lg">Welcome! Please sign in to play.</p>
        </header>

        <div className="bg-gray-800/50 backdrop-blur-md p-8 rounded-2xl shadow-lg w-full max-w-sm border border-indigo-700/50">
          <form onSubmit={handleSubmit}>
            <label htmlFor="login-input" className="text-left block text-indigo-300 font-semibold mb-2">
              Enter Name / Email / Phone
            </label>
            <input
              id="login-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="e.g., LuckyPlayer"
              className="w-full bg-gray-900/70 border border-indigo-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none transition mb-6"
              required
            />
            <button
              type="submit"
              className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 transition-transform transform hover:scale-105 shadow-lg text-lg"
            >
              Login / Register
            </button>
          </form>
        </div>
        <p className="text-xs text-gray-500 mt-6 italic">This is a simulation. Any name will create a new profile with 100 free coins.</p>
      </div>
    </div>
  );
};

export default Login;