import React from 'react';
import Modal from './Modal';

interface AvatarSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (avatarUrl: string) => void;
  currentAvatar: string;
}

const AVATAR_SEEDS = [
    'player1', 'LuckyStar', 'Ace', 'BingoMaster', 'Jackpot', 'Queenie',
    'Winner', 'HousiePro', 'Gambler', 'TicketKing', 'CardShark', 'HighRoller'
];

const AVATAR_STYLES = ['bottts', 'adventurer', 'big-smile', 'miniavs', 'identicon', 'notionists'];

const AvatarSelectionModal: React.FC<AvatarSelectionModalProps> = ({ isOpen, onClose, onSelect, currentAvatar }) => {
    
    const avatars = AVATAR_STYLES.flatMap(style => 
        AVATAR_SEEDS.map(seed => `https://api.dicebear.com/8.x/${style}/svg?seed=${seed}`)
    );

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <div className="text-center">
                <h3 className="text-2xl font-bold mb-6 text-amber-400">Choose Your Avatar</h3>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-4 max-h-96 overflow-y-auto p-2">
                    {avatars.map(url => (
                        <button 
                            key={url}
                            onClick={() => onSelect(url)}
                            className={`p-1 rounded-full transition-all duration-200 focus:outline-none ${currentAvatar === url ? 'bg-amber-400 ring-4 ring-amber-300' : 'hover:bg-indigo-500'}`}
                        >
                            <img 
                                src={url} 
                                alt="avatar" 
                                className="w-full h-full rounded-full bg-gray-700"
                            />
                        </button>
                    ))}
                </div>
            </div>
        </Modal>
    );
};

export default AvatarSelectionModal;