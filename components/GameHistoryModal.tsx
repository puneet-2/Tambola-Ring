import React from 'react';
import Modal from './Modal';
import { GameHistoryEntry } from '../types';

interface GameHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: GameHistoryEntry[];
}

const GameHistoryModal: React.FC<GameHistoryModalProps> = ({ isOpen, onClose, history }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h3 className="text-2xl font-bold mb-6 text-center text-amber-400">Game History</h3>
      <div className="max-h-96 overflow-y-auto space-y-3 pr-2">
        {history.length === 0 ? (
          <p className="text-center text-gray-400">No games played yet. Go win some coins!</p>
        ) : (
          history.map((entry, index) => (
            <div key={index} className="bg-gray-900/70 p-4 rounded-lg flex justify-between items-center border border-indigo-800">
              <div>
                <p className="font-semibold">{new Date(entry.date).toLocaleString()}</p>
                <p className={`text-sm font-bold ${entry.netResult >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  Net: {entry.netResult >= 0 ? '+' : ''}{entry.netResult} coins
                </p>
              </div>
              <div className={`text-lg font-bold ${entry.netResult >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {entry.netResult >= 0 ? 'WIN' : 'LOSS'}
              </div>
            </div>
          ))
        )}
      </div>
    </Modal>
  );
};

export default GameHistoryModal;