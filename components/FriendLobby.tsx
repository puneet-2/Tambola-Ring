import React from 'react';
import { Player } from '../types';

interface FriendLobbyProps {
  player: Player;
  roomCode: string;
  onStartGame: (numTickets: number, bidAmount: number) => void; // Simplified for now
  onLeave: () => void;
}

// In a real app, this would come from a backend service
const MOCK_PLAYERS: Player[] = [
    { name: 'RivalPlayer', avatar: 'https://api.dicebear.com/8.x/adventurer/svg?seed=Rival', coins: 150 },
];

const FriendLobby: React.FC<FriendLobbyProps> = ({ player, roomCode, onStartGame, onLeave }) => {
    const playersInLobby = [player, ...MOCK_PLAYERS];

    const handleCopyCode = () => {
        navigator.clipboard.writeText(roomCode).then(() => {
            alert(`Room code ${roomCode} copied to clipboard!`);
        });
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen text-white p-4 animate-fade-in-up">
            <div className="bg-gray-800/50 backdrop-blur-md p-8 rounded-2xl shadow-lg w-full max-w-lg border border-indigo-700/50">
                <h2 className="text-3xl font-bold text-center mb-4 text-amber-400">Friend Lobby</h2>
                <p className="text-center text-indigo-300 mb-6">Share this code with your friends to have them join.</p>

                <div className="bg-gray-900/70 p-4 rounded-lg flex items-center justify-between mb-8 border border-indigo-600">
                    <span className="text-2xl font-bold tracking-widest text-green-400">{roomCode}</span>
                    <button onClick={handleCopyCode} className="bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-500 transition-colors">
                        Copy
                    </button>
                </div>

                <h3 className="text-xl font-bold mb-4 text-amber-400">Players in Lobby ({playersInLobby.length}/8)</h3>
                <div className="space-y-3 mb-8">
                    {playersInLobby.map((p, index) => (
                         <div key={index} className="bg-gray-900/50 p-3 rounded-lg flex items-center space-x-4">
                            <img src={p.avatar} alt={p.name} className="w-12 h-12 rounded-full border-2 border-amber-400"/>
                            <span className="text-lg font-semibold">{p.name}</span>
                        </div>
                    ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                     <button onClick={onLeave} className="w-full bg-gray-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-gray-700 transition-transform transform hover:scale-105">
                        Leave Lobby
                    </button>
                    <button onClick={() => onStartGame(1, 10)} className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 transition-transform transform hover:scale-105">
                        Start Game
                    </button>
                </div>
                 <p className="text-xs text-center text-gray-500 mt-4 italic">Only the host can start the game.</p>
            </div>
        </div>
    );
};

export default FriendLobby;