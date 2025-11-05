import React, { useState, useEffect } from 'react';

interface AdPlayerProps {
  onAdFinished: () => void;
}

const AdPlayer: React.FC<AdPlayerProps> = ({ onAdFinished }) => {
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  return (
    <div className="fixed inset-0 bg-black/90 flex flex-col items-center justify-center z-50 animate-fade-in-up">
        <div className="absolute top-4 left-4 text-xs font-bold bg-yellow-400 text-black px-2 py-1 rounded">
            Ad
        </div>

        <div className="w-full max-w-lg h-64 bg-gray-800 border-2 border-indigo-600 rounded-lg flex flex-col items-center justify-center text-center p-4 shadow-2xl">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-indigo-400 mb-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
            </svg>
            <h2 className="text-2xl font-bold text-white">Your game will resume after the ad</h2>
            <p className="text-indigo-300">Thank you for supporting Tambola King!</p>
        </div>
        
        <div className="mt-6">
            <button 
                onClick={onAdFinished}
                disabled={countdown > 0}
                className="bg-amber-500 text-gray-900 font-bold py-3 px-8 rounded-lg shadow-lg transition-all duration-300 disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed hover:bg-amber-400 transform hover:scale-105"
            >
                {countdown > 0 ? `Skip Ad in ${countdown}` : 'Skip Ad'}
            </button>
        </div>
    </div>
  );
};

export default AdPlayer;