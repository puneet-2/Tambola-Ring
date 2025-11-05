import React from 'react';
import { Ticket } from '../types';

interface TambolaTicketProps {
  ticket: Ticket;
  onMark: (rowIndex: number, colIndex: number) => void;
}

const TambolaTicket: React.FC<TambolaTicketProps> = ({ ticket, onMark }) => {
  return (
    <div className="bg-gradient-to-br from-indigo-800/50 to-purple-800/50 p-4 rounded-xl shadow-lg border-2 border-indigo-500/50">
      <div className="grid grid-cols-9 gap-1">
        {ticket.flat().map((cell, index) => {
          const rowIndex = Math.floor(index / 9);
          const colIndex = index % 9;
          
          if (cell.value === null) {
            return <div key={index} className="w-full aspect-square bg-gray-900/50 rounded-md"></div>;
          }

          let cellClasses = 'w-full aspect-square flex items-center justify-center text-lg font-bold rounded-md cursor-pointer transition-all duration-300';
          if (cell.isBogey) {
            cellClasses += ' bg-red-600 text-white animate-pulse ring-4 ring-red-400';
          } else if (cell.marked) {
            cellClasses += ' bg-green-500 text-white transform scale-105 ring-4 ring-green-300 shadow-lg';
          } else {
            cellClasses += ' bg-indigo-400 text-gray-900 hover:bg-amber-300 hover:scale-105';
          }
          
          return (
            <div
              key={index}
              onClick={() => onMark(rowIndex, colIndex)}
              className={cellClasses}
            >
              {cell.value}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TambolaTicket;