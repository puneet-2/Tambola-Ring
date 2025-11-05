import React, { useState, useRef, useEffect } from 'react';
import { Player, GameHistoryEntry } from '../types';
import Modal from './Modal';
import AvatarSelectionModal from './AvatarSelectionModal';
import GameHistoryModal from './GameHistoryModal';
import PaymentModal from './PaymentModal';

interface LobbyProps {
  player: Player;
  onStartGame: (numTickets: number, bidAmount: number, gameMode: 'online' | 'friend') => void;
  onAddCoins: (amount: number) => void;
  onUpdateProfile: (name: string, avatar: string) => void;
  gameHistory: GameHistoryEntry[];
  onLogout: () => void;
}

const Lobby: React.FC<LobbyProps> = ({ player, onStartGame, onAddCoins, onUpdateProfile, gameHistory, onLogout }) => {
  const [numTickets, setNumTickets] = useState(1);
  const [bidAmount, setBidAmount] = useState(10);
  const [gameMode, setGameMode] = useState<'online' | 'friend'>('online');
  const [friendCode, setFriendCode] = useState('');
  
  const [isCoinModalOpen, setIsCoinModalOpen] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  
  const [isEditingName, setIsEditingName] = useState(false);
  const [currentName, setCurrentName] = useState(player.name);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditingName && nameInputRef.current) {
      nameInputRef.current.focus();
    }
  }, [isEditingName]);

  const handleStart = () => {
    if (bidAmount > player.coins) {
        alert("Your bid can't be more than your available coins.");
        return;
    }
    onStartGame(numTickets, bidAmount, gameMode);
  };
  
  const handleNameSave = () => {
      if (currentName.trim()) {
          onUpdateProfile(currentName.trim(), player.avatar);
      } else {
          setCurrentName(player.name); // Revert if empty
      }
      setIsEditingName(false);
  }

  const handleAvatarSelect = (avatarUrl: string) => {
      onUpdateProfile(player.name, avatarUrl);
      setIsAvatarModalOpen(false);
  }

  const handleFriendCodeAction = () => {
    if (friendCode) {
        // In a real app, this would use a service to validate and join the room.
        alert(`Joining room ${friendCode}... (feature not fully implemented)`);
    } else {
        handleStart(); // Create a new friend room
    }
  };


  return (
    <div className="flex flex-col items-center justify-center h-full text-white p-4 animate-fade-in-up">
      <header className="text-center mb-6 flex-shrink-0">
        <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-yellow-500 tracking-tight">Tambola King</h1>
        <p className="text-indigo-300">The ultimate online Housie experience</p>
      </header>
      
      {/* Player Profile Card */}
      <div className="bg-gray-800/50 backdrop-blur-md p-5 rounded-2xl shadow-lg w-full max-w-md mb-6 border border-indigo-700/50 flex items-center space-x-4 flex-shrink-0">
        <div className="relative group">
          <img src={player.avatar} alt="Player Avatar" className="w-20 h-20 rounded-full border-4 border-amber-400 cursor-pointer transition-transform transform group-hover:scale-110" onClick={() => setIsAvatarModalOpen(true)} />
          <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <p className="text-xs font-bold">EDIT</p>
          </div>
        </div>
        <div className="flex-grow">
          {isEditingName ? (
            <input 
              ref={nameInputRef}
              type="text" 
              value={currentName}
              onChange={(e) => setCurrentName(e.target.value)}
              onBlur={handleNameSave}
              onKeyDown={(e) => e.key === 'Enter' && handleNameSave()}
              className="text-2xl font-bold bg-transparent border-b-2 border-amber-400 focus:outline-none w-full"
            />
          ) : (
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold cursor-pointer" onClick={() => setIsEditingName(true)}>{player.name}</h2>
              <svg onClick={() => setIsEditingName(true)} xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 hover:text-white cursor-pointer" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
            </div>
          )}
          <div className="flex items-center mt-1">
            <span className="text-yellow-400 text-3xl font-bold">{player.coins}</span>
            <span className="ml-2 text-gray-400">coins</span>
            <button onClick={() => setIsCoinModalOpen(true)} className="ml-4 bg-green-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-xl font-bold hover:bg-green-600 transition-transform transform hover:scale-110 shadow-lg">+</button>
          </div>
        </div>
        <div className="flex flex-col gap-2">
            <button onClick={() => setIsHistoryModalOpen(true)} className="bg-indigo-600/50 p-2 rounded-full hover:bg-indigo-500 transition-colors" aria-label="Game History">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </button>
            <button onClick={onLogout} className="bg-rose-600/50 p-2 rounded-full hover:bg-rose-500 transition-colors" aria-label="Logout">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </button>
        </div>
      </div>

      {/* Game Setup Card */}
      <div className="bg-gray-800/50 backdrop-blur-md p-6 rounded-2xl shadow-lg w-full max-w-md border border-indigo-700/50 flex-shrink-0">
        <div className="relative flex rounded-lg bg-indigo-900/50 p-1 mb-6">
            <div className={`absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] bg-amber-500 rounded-md transition-transform duration-300 ease-in-out ${gameMode === 'friend' ? 'translate-x-full' : 'translate-x-0'}`}></div>
            <button onClick={() => setGameMode('online')} className="relative w-1/2 p-3 rounded-md font-bold transition-colors text-white">Play Online</button>
            <button onClick={() => setGameMode('friend')} className="relative w-1/2 p-3 rounded-md font-bold transition-colors text-white">With Friends</button>
        </div>
        
        <div className="space-y-4 mb-6">
            <div className="flex justify-between items-center bg-gray-900/50 p-3 rounded-lg">
                <label className="text-indigo-300 font-semibold">Tickets</label>
                <div className="flex items-center gap-4">
                    <button onClick={() => setNumTickets(t => Math.max(1, t - 1))} className="w-8 h-8 rounded-full bg-indigo-600 font-bold text-lg">-</button>
                    <span className="text-xl font-bold w-8 text-center">{numTickets}</span>
                    <button onClick={() => setNumTickets(t => Math.min(4, t + 1))} className="w-8 h-8 rounded-full bg-indigo-600 font-bold text-lg">+</button>
                </div>
            </div>
            <div className="flex justify-between items-center bg-gray-900/50 p-3 rounded-lg">
                <label className="text-indigo-300 font-semibold">Bid Amount</label>
                <div className="flex items-center gap-4">
                    <button onClick={() => setBidAmount(b => Math.max(10, b - 10))} className="w-8 h-8 rounded-full bg-indigo-600 font-bold text-lg">-</button>
                    <span className="text-xl font-bold w-12 text-center">{bidAmount}</span>
                    <button onClick={() => setBidAmount(b => Math.min(player.coins, b + 10))} className="w-8 h-8 rounded-full bg-indigo-600 font-bold text-lg">+</button>
                </div>
            </div>
        </div>

        {gameMode === 'friend' && (
            <div className="space-y-3">
                 <input type="text" value={friendCode} onChange={(e) => setFriendCode(e.target.value)} placeholder="Enter code to join..." className="w-full bg-gray-900/70 border border-indigo-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none transition" />
                 <button onClick={handleFriendCodeAction} className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 transition-transform transform hover:scale-105 shadow-lg">
                    {friendCode ? 'Join Game' : 'Create Room'}
                </button>
            </div>
        )}

        {gameMode === 'online' && (
             <button onClick={handleStart} className="w-full bg-rose-600 text-white font-bold py-4 px-4 rounded-lg hover:bg-rose-700 transition-transform transform hover:scale-105 shadow-lg text-lg">
                Find Match
            </button>
        )}
      </div>

       <PaymentModal 
         isOpen={isCoinModalOpen} 
         onClose={() => setIsCoinModalOpen(false)}
         onPurchaseSuccess={onAddCoins} 
       />
       <AvatarSelectionModal
          isOpen={isAvatarModalOpen}
          onClose={() => setIsAvatarModalOpen(false)}
          onSelect={handleAvatarSelect}
          currentAvatar={player.avatar}
       />
       <GameHistoryModal 
          isOpen={isHistoryModalOpen}
          onClose={() => setIsHistoryModalOpen(false)}
          history={gameHistory}
       />
    </div>
  );
};

export default Lobby;