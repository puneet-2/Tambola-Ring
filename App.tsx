import React, { useState, useCallback, useEffect, useRef } from 'react';
import { GameState, Player, Screen, GameHistoryEntry } from './types';
import Lobby from './components/Lobby';
import GameBoard from './components/GameBoard';
import FriendLobby from './components/FriendLobby';
import AdPlayer from './components/AdPlayer';
import Login from './components/Login';
import { generateTicket } from './services/gameLogic';

const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>(Screen.Lobby);
  const [player, setPlayer] = useState<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [gameHistory, setGameHistory] = useState<GameHistoryEntry[]>([]);
  const [friendLobbyCode, setFriendLobbyCode] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    try {
      const savedPlayerJson = localStorage.getItem('tambolaPlayer');
      if (savedPlayerJson) {
        setPlayer(JSON.parse(savedPlayerJson));
      }
    } catch (error) {
      console.error("Failed to parse player from localStorage", error);
      localStorage.removeItem('tambolaPlayer');
    } finally {
      setIsLoading(false);
    }
    
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);
  
  useEffect(() => {
    const music = audioRef.current;
    if (!music || !player) return;
    
    if (screen === Screen.Lobby) {
        music.play().catch(error => console.log("Autoplay was prevented:", error));
    } else {
        music.pause();
    }
  }, [screen, player]);

  const handleLogin = useCallback((name: string) => {
    const newPlayer: Player = {
      name,
      avatar: `https://api.dicebear.com/8.x/bottts/svg?seed=${encodeURIComponent(name)}`,
      coins: 100, // Welcome bonus for all players
    };
    localStorage.setItem('tambolaPlayer', JSON.stringify(newPlayer));
    setPlayer(newPlayer);
    setScreen(Screen.Lobby);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('tambolaPlayer');
    setPlayer(null);
  }, []);

  const handleStartGame = useCallback((
    numTickets: number,
    bidAmount: number,
    gameMode: 'online' | 'friend'
  ) => {
    if (!player) return;

    if (player.coins < bidAmount) {
      alert("Not enough coins!");
      return;
    }

    if (gameMode === 'friend') {
      const newCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      setFriendLobbyCode(newCode);
      setScreen(Screen.FriendLobby);
      return;
    }
    
    setPlayer(p => p ? ({ ...p, coins: p.coins - bidAmount }) : null);
    
    const tickets = Array.from({ length: numTickets }, () => generateTicket());

    setGameState({
      tickets: tickets,
      calledNumbers: new Set(),
      lastCalledNumber: null,
      isGameRunning: true,
      winningPatterns: {
        earlyFive: { claimed: false, winner: null },
        topLine: { claimed: false, winner: null },
        middleLine: { claimed: false, winner: null },
        bottomLine: { claimed: false, winner: null },
        fourCorners: { claimed: false, winner: null },
        fullHouse: { claimed: false, winner: null },
      },
      prizePool: bidAmount * 2,
      player,
    });
    setScreen(Screen.Game);
  }, [player]);

  const handleStartFriendGameFromLobby = useCallback((numTickets: number, bidAmount: number) => {
    if (!player) return;

     if (player.coins < bidAmount) {
      alert("Not enough coins!");
      return;
    }
    setPlayer(p => p ? ({ ...p, coins: p.coins - bidAmount }) : null);
    
    const tickets = Array.from({ length: numTickets }, () => generateTicket());
    setGameState({
      tickets,
      calledNumbers: new Set(),
      lastCalledNumber: null,
      isGameRunning: true,
      winningPatterns: {
        earlyFive: { claimed: false, winner: null },
        topLine: { claimed: false, winner: null },
        middleLine: { claimed: false, winner: null },
        bottomLine: { claimed: false, winner: null },
        fourCorners: { claimed: false, winner: null },
        fullHouse: { claimed: false, winner: null },
      },
      prizePool: bidAmount * 2,
      player,
    });
    setScreen(Screen.Game);
  }, [player]);

  const handleQuitGame = useCallback((winnings: number) => {
    const netResult = winnings - (gameState?.prizePool ? (gameState.prizePool / 2) : 0);
    const newHistoryEntry: GameHistoryEntry = {
      date: new Date().toISOString(),
      winnings,
      netResult,
    };
    setGameHistory(prev => [newHistoryEntry, ...prev]);
    setPlayer(p => p ? ({ ...p, coins: p.coins + winnings }) : null);
    setGameState(null);
    setFriendLobbyCode(null);
    setScreen(Screen.Ad);
  }, [gameState]);

  const handleAdFinished = useCallback(() => {
    setScreen(Screen.Lobby);
  }, []);
  
  const addCoins = (amount: number) => {
    setPlayer(p => p ? ({...p, coins: p.coins + amount}) : null);
  };
  
  const updateProfile = (name: string, avatar: string) => {
    setPlayer(p => {
        if (!p) return null;
        const updatedPlayer = { ...p, name, avatar };
        localStorage.setItem('tambolaPlayer', JSON.stringify(updatedPlayer));
        return updatedPlayer;
    });
  };

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-indigo-900 to-purple-900">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-amber-400"></div>
      </div>
    );
  }

  if (!player) {
    return <Login onLogin={handleLogin} />;
  }

  const renderScreen = () => {
    switch (screen) {
      case Screen.Game:
        return gameState && <GameBoard initialGameState={gameState} onQuit={handleQuitGame} />;
      case Screen.FriendLobby:
        return <FriendLobby 
                  player={player} 
                  roomCode={friendLobbyCode!}
                  onStartGame={handleStartFriendGameFromLobby}
                  onLeave={() => setScreen(Screen.Lobby)} 
               />;
      case Screen.Ad:
        return <AdPlayer onAdFinished={handleAdFinished} />;
      case Screen.Lobby:
      default:
        return <Lobby 
                  player={player} 
                  onStartGame={handleStartGame} 
                  onAddCoins={addCoins}
                  onUpdateProfile={updateProfile}
                  gameHistory={gameHistory}
                  onLogout={handleLogout}
                />;
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-gradient-to-br from-gray-900 via-indigo-900 to-purple-900 font-sans">
      <audio ref={audioRef} src="https://cdn.pixabay.com/audio/2022/02/07/audio_a1b143f520.mp3" loop />
      <main className="container mx-auto p-4 h-full">
        {renderScreen()}
      </main>
    </div>
  );
};

export default App;