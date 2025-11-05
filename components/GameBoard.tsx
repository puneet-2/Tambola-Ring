import React, { useState, useEffect, useCallback, useReducer } from 'react';
import { GameState, Ticket, WinningPatternType } from '../types';
import { ALL_NUMBERS, WINNING_PATTERN_NAMES, PRIZE_DISTRIBUTION, TAMBOLA_SLANG } from '../constants';
import TambolaTicket from './TambolaTicket';
import { checkWin } from '../services/gameLogic';
import Modal from './Modal';
import VoiceChat from './VoiceChat';

interface GameBoardProps {
  initialGameState: GameState;
  onQuit: (winnings: number) => void;
}

type GameAction =
  | { type: 'CALL_NUMBER'; payload: number }
  | { type: 'MARK_NUMBER'; payload: { ticketIndex: number; rowIndex: number; colIndex: number } }
  | { type: 'PAUSE_GAME' }
  | { type: 'RESUME_GAME' }
  | { type: 'CLAIM_WIN'; payload: { pattern: WinningPatternType; prize: number } }
  | { type: 'RESET_BOGEYS' };

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'CALL_NUMBER':
      return {
        ...state,
        lastCalledNumber: action.payload,
        calledNumbers: new Set(state.calledNumbers).add(action.payload),
      };
    case 'MARK_NUMBER': {
      const { ticketIndex, rowIndex, colIndex } = action.payload;
      const newTickets = [...state.tickets];
      const ticket = newTickets[ticketIndex];
      const numberCell = ticket[rowIndex][colIndex];
      if (numberCell.value) {
        if (state.calledNumbers.has(numberCell.value)) {
          numberCell.marked = !numberCell.marked;
          numberCell.isBogey = false;
        } else {
          numberCell.isBogey = true;
        }
      }
      return { ...state, tickets: newTickets };
    }
    case 'PAUSE_GAME':
      return { ...state, isGameRunning: false };
    case 'RESUME_GAME':
      return { ...state, isGameRunning: true };
    case 'CLAIM_WIN': {
      const { pattern, prize } = action.payload;
      return {
        ...state,
        player: { ...state.player, coins: state.player.coins + prize },
        winningPatterns: {
          ...state.winningPatterns,
          [pattern]: { claimed: true, winner: state.player.name },
        },
      };
    }
    case 'RESET_BOGEYS': {
        const newTickets = state.tickets.map(ticket => 
            ticket.map(row => 
                row.map(cell => ({ ...cell, isBogey: false }))
            )
        );
        return { ...state, tickets: newTickets };
    }
    default:
      return state;
  }
}


const GameBoard: React.FC<GameBoardProps> = ({ initialGameState, onQuit }) => {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);
  const [currentSlang, setCurrentSlang] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState({ title: '', body: '' });
  const [winnings, setWinnings] = useState(0);
  const [indianVoice, setIndianVoice] = useState<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      // Prioritize any voice that is explicitly for Indian English (en-IN).
      // This is more robust than searching for a specific name like 'Google'.
      const voice = voices.find(v => v.lang === 'en-IN');
      if (voice) {
        setIndianVoice(voice);
      }
    };
    
    window.speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const speak = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
       if (indianVoice) {
          utterance.voice = indianVoice;
      } else {
          // Fallback to setting language, letting the browser choose the best voice
          utterance.lang = 'en-IN';
      }
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  }, [indianVoice]);

  const callNextNumber = useCallback(() => {
    dispatch({ type: 'RESET_BOGEYS' });
    const remainingNumbers = ALL_NUMBERS.filter(n => !state.calledNumbers.has(n));
    if (remainingNumbers.length === 0) {
      dispatch({ type: 'PAUSE_GAME' });
      setModalContent({ title: 'Game Over', body: 'All numbers have been called!' });
      setShowModal(true);
      return;
    }
    const nextNumber = remainingNumbers[Math.floor(Math.random() * remainingNumbers.length)];
    dispatch({ type: 'CALL_NUMBER', payload: nextNumber });
    
    const slang = TAMBOLA_SLANG[nextNumber] || '';
    setCurrentSlang(slang);
    speak(`${slang}. Number ${nextNumber}.`);
    
  }, [state.calledNumbers, speak]);

  useEffect(() => {
    if (state.isGameRunning) {
      const interval = setInterval(callNextNumber, 5000);
      return () => clearInterval(interval);
    }
  }, [state.isGameRunning, callNextNumber]);

  const handleMarkNumber = useCallback((ticketIndex: number, rowIndex: number, colIndex: number) => {
    dispatch({ type: 'MARK_NUMBER', payload: { ticketIndex, rowIndex, colIndex } });
  }, []);
  
  const handleClaim = (pattern: WinningPatternType) => {
      dispatch({ type: 'PAUSE_GAME' });
      const isWin = state.tickets.some(ticket => checkWin(ticket, state.calledNumbers, pattern));
  
      if (isWin) {
          const prize = Math.floor(state.prizePool * PRIZE_DISTRIBUTION[pattern]);
          setWinnings(w => w + prize);
          dispatch({ type: 'CLAIM_WIN', payload: { pattern, prize } });
          setModalContent({ title: 'Claim Verified!', body: `Congratulations! You won ${WINNING_PATTERN_NAMES[pattern]} and earned ${prize} coins.` });
      } else {
          const penalty = 10;
          const finalPenalty = Math.min(penalty, state.player.coins + winnings);
          dispatch({ type: 'CLAIM_WIN', payload: { pattern, prize: -finalPenalty } });
          setWinnings(w => w - finalPenalty);
          setModalContent({ title: 'Incorrect Claim!', body: `That's a bogey! A penalty of ${finalPenalty} coins has been applied.` });
      }
      setShowModal(true);
  
      if (pattern === WinningPatternType.FullHouse && isWin) {
          // Game ends
      } else {
          setTimeout(() => {
              setShowModal(false);
              dispatch({ type: 'RESUME_GAME' });
          }, 3000);
      }
  };
  
  const sortedCalledNumbers = Array.from(state.calledNumbers).sort((a, b) => a - b);

  return (
    <div className="flex flex-col h-full w-full p-2 sm:p-4 gap-4">
      {/* Header */}
      <header className="flex-shrink-0 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1 bg-gray-800/50 backdrop-blur-md p-4 rounded-2xl shadow-lg text-center border border-indigo-700/50 relative overflow-hidden flex flex-col justify-center items-center min-h-[150px]">
           <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[200%] h-24 bg-amber-400/30 blur-3xl rounded-full animate-pulse-strong"></div>
            <p className="text-indigo-300 text-md font-semibold">Number Called</p>
            <p className="text-7xl font-black text-amber-400 my-1 drop-shadow-lg relative">{state.lastCalledNumber || '-'}</p>
            <p className="text-amber-300 h-6 text-lg italic relative">{currentSlang || ' '}</p>
        </div>
        <div className="lg:col-span-2 bg-gray-800/50 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-indigo-700/50 h-[150px] flex flex-col">
            <h3 className="text-sm font-bold text-amber-400 text-center flex-shrink-0 mb-2">CALLED NUMBERS ({sortedCalledNumbers.length})</h3>
            <div className="flex-grow overflow-y-auto pr-2">
              <div className="flex flex-wrap gap-2 justify-center">
                  {sortedCalledNumbers.map(num => (
                      <div key={num} className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-full text-sm font-bold bg-green-500 text-white shadow-md">
                          {num}
                      </div>
                  ))}
              </div>
            </div>
        </div>
      </header>

      {/* Main Content: Tickets */}
      <main className="flex-grow min-h-0">
        <div className="h-full w-full grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto p-1">
            {state.tickets.map((ticket, index) => (
                <TambolaTicket key={index} ticket={ticket} onMark={(r, c) => handleMarkNumber(index, r, c)} />
            ))}
        </div>
      </main>

      {/* Footer: Actions */}
      <footer className="flex-shrink-0 bg-gray-800/50 backdrop-blur-md p-3 rounded-2xl shadow-lg border border-indigo-700/50">
         <div className="w-full grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
            {Object.values(WinningPatternType).map(pattern => (
                <button 
                    key={pattern}
                    onClick={() => handleClaim(pattern)}
                    disabled={state.winningPatterns[pattern].claimed}
                    className="p-2 bg-indigo-600 rounded-lg font-semibold disabled:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-500 transition-transform transform hover:scale-105 text-xs sm:text-sm"
                >
                    {WINNING_PATTERN_NAMES[pattern]} {state.winningPatterns[pattern].claimed ? '✓' : ''}
                </button>
            ))}
             <button onClick={() => onQuit(winnings)} className="bg-rose-600 p-2 rounded-lg font-bold hover:bg-rose-700 transition-transform transform hover:scale-105 text-xs sm:text-sm">
                Quit
            </button>
         </div>
      </footer>


      {/* Floating Voice Chat */}
      <VoiceChat />

      <Modal isOpen={showModal} onClose={() => {
        setShowModal(false);
        if(!state.isGameRunning && state.calledNumbers.size < 90) dispatch({type: 'RESUME_GAME'})
      }}>
        <h3 className="text-2xl font-bold mb-4 text-amber-400">{modalContent.title}</h3>
        <p className="text-indigo-300">{modalContent.body}</p>
      </Modal>
    </div>
  );
};

export default GameBoard;